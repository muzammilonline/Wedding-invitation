import { NextResponse } from "next/server";
import { addWish, listWishes, StorageNotConfiguredError } from "@/lib/wishes-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PAGE_SIZE = 9;
const MAX_NAME = 60;
const MAX_MESSAGE = 500;

// Best-effort per-instance rate limit: 3 wishes per minute per IP.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 3;
}

const clean = (v: unknown) =>
  typeof v === "string"
    ? v
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .replace(/\s+\n/g, "\n")
        .trim()
    : "";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const offset = Math.max(0, Number.parseInt(searchParams.get("offset") ?? "0", 10) || 0);
  try {
    return NextResponse.json(await listWishes(offset, PAGE_SIZE));
  } catch (err) {
    console.error("[wishes:GET]", err);
    return NextResponse.json({ error: "Could not load wishes.", detail: errorDetail(err) }, { status: 500 });
  }
}

/** Short, credential-free description of a server/DB error for the client. */
function errorDetail(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  return raw.replace(/postgres(?:ql)?:\/\/\S+/gi, "[database-url]").slice(0, 200);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field.
  if (clean(body.website)) return NextResponse.json({ ok: true }, { status: 201 });

  const name = clean(body.name).replace(/\s+/g, " ");
  const message = clean(body.message);

  if (!name || name.length > MAX_NAME) {
    return NextResponse.json({ error: `Please enter your name (max ${MAX_NAME} characters).` }, { status: 400 });
  }
  if (message.length < 2 || message.length > MAX_MESSAGE) {
    return NextResponse.json({ error: `Please write a wish between 2 and ${MAX_MESSAGE} characters.` }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many wishes at once — please try again in a minute." }, { status: 429 });
  }

  try {
    const result = await addWish(name, message);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("[wishes:POST]", err);
    if (err instanceof StorageNotConfiguredError) {
      return NextResponse.json(
        { error: "Guestbook storage is not configured: DATABASE_URL is missing on the server." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: `Could not save your wish (server error: ${errorDetail(err)}).`, detail: errorDetail(err) },
      { status: 500 },
    );
  }
}
