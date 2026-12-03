import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * Guestbook storage — first configured backend wins:
 *
 * 0. Neon Postgres (recommended).
 *    Env: DATABASE_URL  (auto-added by Vercel → Storage → Neon; POSTGRES_URL also accepted)
 *    The `wishes` table is created automatically on first use.
 * 1. Upstash Redis (recommended on Vercel: Storage → Upstash for Redis → Connect).
 *    Env: KV_REST_API_URL + KV_REST_API_TOKEN   (auto-added by the Vercel integration)
 *     or  UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * 2. Supabase.
 *    Env: SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY  (run supabase/schema.sql once)
 * 3. Local dev only: data/wishes.json.
 *
 * On a deployed server (Vercel) with no backend configured, saving throws
 * StorageNotConfiguredError instead of silently keeping wishes in memory,
 * because serverless instances lose memory between requests and deploys.
 */

export type Wish = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
};

type StoredWish = Wish & { approved: boolean };

export type WishPage = { wishes: Wish[]; total: number; hasMore: boolean };

export class StorageNotConfiguredError extends Error {
  constructor() {
    super(
      "Guestbook storage is not configured: DATABASE_URL is not set on this deployment. Add DATABASE_URL (Neon Postgres), KV_REST_API_URL + KV_REST_API_TOKEN (Upstash Redis) or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in Vercel → Settings → Environment Variables, then redeploy.",
    );
    this.name = "StorageNotConfiguredError";
  }
}

const requireApproval = () => process.env.WISHES_REQUIRE_APPROVAL === "true";
const isDeployed = () => Boolean(process.env.VERCEL);

/* ---------------- Neon Postgres ---------------- */

let neonSql: NeonQueryFunction<false, false> | null = null;
let schemaReady: Promise<void> | null = null;

/**
 * Resolves the Postgres connection string. Prefers DATABASE_URL, then POSTGRES_URL,
 * then any prefixed variant the Vercel/Neon integration may create
 * (e.g. STORAGE_DATABASE_URL, NEON_DATABASE_URL). Tolerates pasted quotes or a
 * leading `psql '...'` wrapper copied from the Neon console.
 */
function databaseUrl(): string | null {
  const env = process.env;
  const candidates = [
    env.DATABASE_URL,
    env.POSTGRES_URL,
    ...Object.keys(env)
      .filter((k) => /(^|_)(DATABASE_URL|POSTGRES_URL)$/.test(k))
      .sort()
      .map((k) => env[k]),
  ];
  for (const raw of candidates) {
    const match = raw?.match(/postgres(?:ql)?:\/\/[^\s'"]+/);
    if (match) return match[0];
  }
  return null;
}

function pg(): NeonQueryFunction<false, false> | null {
  const url = databaseUrl();
  if (!url) return null;
  neonSql ??= neon(url);
  return neonSql;
}

/** Creates the table/index once per server instance (idempotent; compatible with supabase/schema.sql). */
function ensureSchema(sql: NeonQueryFunction<false, false>): Promise<void> {
  schemaReady ??= (async () => {
    await sql`
      create table if not exists wishes (
        id uuid primary key default gen_random_uuid(),
        name text not null check (char_length(name) between 1 and 60),
        message text not null check (char_length(message) between 1 and 500),
        approved boolean not null default true,
        created_at timestamptz not null default now()
      )`;
    await sql`create index if not exists wishes_created_at_idx on wishes (created_at desc)`;
  })().catch((err: unknown) => {
    schemaReady = null; // retry on the next request
    throw err;
  });
  return schemaReady;
}

type PgRow = { id: string; name: string; message: string; created_at: string | Date };
const fromPgRow = (r: PgRow): Wish => ({
  id: r.id,
  name: r.name,
  message: r.message,
  createdAt: new Date(r.created_at).toISOString(),
});

/* ---------------- Upstash Redis (REST, no extra dependency) ---------------- */

const LIST_KEY = "wishes:approved";
const PENDING_KEY = "wishes:pending";

function redisConfig() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function redis<T>(command: (string | number)[]): Promise<T> {
  const cfg = redisConfig()!;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(`Redis ${command[0]} failed: ${data.error ?? res.status}`);
  return data.result as T;
}

/* ---------------- Supabase ---------------- */

let client: SupabaseClient | null = null;
function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  return client;
}

type Row = { id: string; name: string; message: string; created_at: string };
const fromRow = (r: Row): Wish => ({ id: r.id, name: r.name, message: r.message, createdAt: r.created_at });

/* ---------------- Local JSON file (dev only) ---------------- */

const FILE = path.join(process.cwd(), "data", "wishes.json");

async function readLocal(): Promise<StoredWish[]> {
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(FILE, "utf8"));
    return Array.isArray(parsed) ? (parsed as StoredWish[]) : [];
  } catch {
    return [];
  }
}

async function writeLocal(list: StoredWish[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2), "utf8");
}

/* ---------------- Public API ---------------- */

export async function listWishes(offset: number, limit: number): Promise<WishPage> {
  const sql = pg();
  if (sql) {
    await ensureSchema(sql);
    const [rows, counted] = await Promise.all([
      sql`select id, name, message, created_at from wishes
          where approved = true
          order by created_at desc
          limit ${limit} offset ${offset}`,
      sql`select count(*)::int as total from wishes where approved = true`,
    ]);
    const total = Number((counted[0] as { total: number } | undefined)?.total ?? 0);
    return { wishes: (rows as PgRow[]).map(fromPgRow), total, hasMore: offset + limit < total };
  }

  if (redisConfig()) {
    const [items, total] = await Promise.all([
      redis<string[]>(["LRANGE", LIST_KEY, offset, offset + limit - 1]),
      redis<number>(["LLEN", LIST_KEY]),
    ]);
    const wishes = items.map((s) => JSON.parse(s) as Wish);
    return { wishes, total, hasMore: offset + limit < total };
  }

  const db = supabase();
  if (db) {
    const { data, count, error } = await db
      .from("wishes")
      .select("id,name,message,created_at", { count: "exact" })
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);
    if (error) throw new Error(error.message);
    const total = count ?? 0;
    return { wishes: (data as Row[]).map(fromRow), total, hasMore: offset + limit < total };
  }

  if (isDeployed()) {
    // Nothing persistent to read from — show an empty list rather than an error.
    console.error(`[wishes] ${new StorageNotConfiguredError().message}`);
    return { wishes: [], total: 0, hasMore: false };
  }

  const all = (await readLocal())
    .filter((w) => w.approved)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const wishes = all.slice(offset, offset + limit).map(({ id, name, message, createdAt }) => ({ id, name, message, createdAt }));
  return { wishes, total: all.length, hasMore: offset + limit < all.length };
}

export async function addWish(name: string, message: string): Promise<{ wish: Wish; approved: boolean }> {
  const approved = !requireApproval();
  const wish: Wish = { id: crypto.randomUUID(), name, message, createdAt: new Date().toISOString() };

  const sql = pg();
  if (sql) {
    await ensureSchema(sql);
    const rows = (await sql`
      insert into wishes (id, name, message, approved)
      values (${wish.id}, ${name}, ${message}, ${approved})
      returning id, name, message, created_at`) as PgRow[];
    return { wish: fromPgRow(rows[0]), approved };
  }

  if (redisConfig()) {
    // Newest first: LPUSH + LRANGE 0..n returns latest wishes first.
    await redis<number>(["LPUSH", approved ? LIST_KEY : PENDING_KEY, JSON.stringify(wish)]);
    return { wish, approved };
  }

  const db = supabase();
  if (db) {
    const { data, error } = await db
      .from("wishes")
      .insert({ name, message, approved })
      .select("id,name,message,created_at")
      .single();
    if (error) throw new Error(error.message);
    return { wish: fromRow(data as Row), approved };
  }

  if (isDeployed()) throw new StorageNotConfiguredError();

  const list = await readLocal();
  await writeLocal([{ ...wish, approved }, ...list]);
  return { wish, approved };
}
