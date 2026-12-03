import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Guestbook storage.
 * - If SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set → Supabase (persistent, free tier).
 * - Otherwise → data/wishes.json locally. On Vercel the filesystem is read-only,
 *   so it silently falls back to in-memory storage (resets on cold start / redeploy).
 */

export type Wish = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
};

type StoredWish = Wish & { approved: boolean };

export type WishPage = { wishes: Wish[]; total: number; hasMore: boolean };

const requireApproval = () => process.env.WISHES_REQUIRE_APPROVAL === "true";

/* ---------------- Supabase ---------------- */

let client: SupabaseClient | null = null;
function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}

type Row = { id: string; name: string; message: string; created_at: string };
const fromRow = (r: Row): Wish => ({ id: r.id, name: r.name, message: r.message, createdAt: r.created_at });

/* ---------------- JSON file / memory fallback ---------------- */

const FILE = path.join(process.cwd(), "data", "wishes.json");
let memory: StoredWish[] | null = null;

async function readLocal(): Promise<StoredWish[]> {
  if (memory) return memory;
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(FILE, "utf8"));
    memory = Array.isArray(parsed) ? (parsed as StoredWish[]) : [];
  } catch {
    memory = [];
  }
  return memory;
}

async function writeLocal(list: StoredWish[]) {
  memory = list;
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // Read-only filesystem (e.g. Vercel) — keep in memory only.
  }
}

/* ---------------- Public API ---------------- */

export async function listWishes(offset: number, limit: number): Promise<WishPage> {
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

  const all = (await readLocal())
    .filter((w) => w.approved)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const wishes = all.slice(offset, offset + limit).map(({ id, name, message, createdAt }) => ({ id, name, message, createdAt }));
  return { wishes, total: all.length, hasMore: offset + limit < all.length };
}

export async function addWish(name: string, message: string): Promise<{ wish: Wish; approved: boolean }> {
  const approved = !requireApproval();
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

  const wish: StoredWish = { id: crypto.randomUUID(), name, message, createdAt: new Date().toISOString(), approved };
  const list = await readLocal();
  await writeLocal([wish, ...list]);
  return { wish: { id: wish.id, name, message, createdAt: wish.createdAt }, approved };
}
