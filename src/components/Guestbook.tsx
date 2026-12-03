"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Section, { SectionHeading } from "./Section";
import { gsap } from "@/lib/gsap";
import { backgroundQuotes } from "@/data/wedding";
import type { Wish, WishPage } from "@/lib/wishes-store";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Guestbook() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "ok" | "error"; text?: string }>({ kind: "idle" });
  const listRef = useRef<HTMLUListElement>(null);

  const load = useCallback(async (offset: number) => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch(`/api/wishes?offset=${offset}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      const page = (await res.json()) as WishPage;
      setWishes((prev) => {
        const merged = offset === 0 ? page.wishes : [...prev, ...page.wishes];
        return merged.filter((w, i, a) => a.findIndex((x) => x.id === w.id) === i);
      });
      setTotal(page.total);
      setHasMore(page.hasMore);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(0);
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status.kind === "sending") return;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message, website }),
      });
      const data = (await res.json()) as { wish?: Wish; approved?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      if (data.wish && data.approved) {
        setWishes((prev) => [data.wish!, ...prev]);
        setTotal((t) => t + 1);
        requestAnimationFrame(() => {
          const first = listRef.current?.firstElementChild;
          if (first) gsap.from(first, { autoAlpha: 0, y: -30, scale: 0.95, duration: 0.8, ease: "back.out(1.6)" });
        });
      }
      setName("");
      setMessage("");
      setStatus({
        kind: "ok",
        text: data.approved === false ? "Thank you! Your wish will appear once approved. 💌" : "Jazakallah khair! Your wish has been added. 💌",
      });
    } catch (err) {
      setStatus({ kind: "error", text: err instanceof Error ? err.message : "Something went wrong." });
    }
  };

  const input =
    "w-full rounded-2xl border border-gold-400/25 bg-white/5 px-5 py-3.5 font-sans text-sm text-ivory placeholder:text-ivory/35 outline-none transition focus:border-gold-300/70 focus:bg-white/10 focus:ring-2 focus:ring-gold-400/20";

  return (
    <Section id="wishes" quote={backgroundQuotes.wishes}>
      <SectionHeading eyebrow="Blessings & Duas" before="Send your heartfelt" accent="wishes & duas" />

      <form data-reveal onSubmit={submit} className="glass glow-border mx-auto grid max-w-2xl gap-4 rounded-3xl p-6 sm:p-10" data-no-burst>
        <label className="grid gap-2">
          <span className="eyebrow text-[0.6rem]">Your name</span>
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoComplete="name" placeholder="e.g. Aisha & family" />
        </label>
        <label className="grid gap-2">
          <span className="eyebrow text-[0.6rem]">Your wish</span>
          <textarea
            className={`${input} min-h-32 resize-y`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={500}
            minLength={2}
            required
            placeholder="May Allah bless your union with love, mercy and endless happiness…"
          />
          <span className="text-right font-sans text-[0.65rem] text-ivory/40">{message.length}/500</span>
        </label>
        {/* Honeypot — hidden from humans */}
        <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="mt-2 rounded-full bg-linear-to-r from-gold-400 via-rosegold to-gold-300 px-8 py-3.5 font-sans text-xs font-medium tracking-[0.3em] text-plum-900 uppercase shadow-[0_10px_30px_-10px_rgba(212,175,55,0.7)] transition hover:scale-[1.02] hover:brightness-110 active:scale-95 disabled:opacity-60"
        >
          {status.kind === "sending" ? "Sending…" : "Send wishes ♡"}
        </button>
        {status.text && (
          <p role="status" className={`text-center font-sans text-sm ${status.kind === "error" ? "text-crimson-400" : "text-gold-200"}`}>
            {status.text}
          </p>
        )}
      </form>

      <p data-reveal className="eyebrow mt-16 text-center">
        ✨ {total} {total === 1 ? "blessing" : "blessings"} received
      </p>

      <ul ref={listRef} className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {wishes.map((w) => (
          <li key={w.id} className="glass flex flex-col rounded-2xl p-6">
            <p className="font-display text-3xl leading-none text-gold-400/50" aria-hidden>
              “
            </p>
            <p className="flex-1 font-display text-lg leading-relaxed whitespace-pre-line text-ivory/90 italic">{w.message}</p>
            <div className="mt-5 flex items-center justify-between border-t border-gold-400/15 pt-4">
              <span className="font-sans text-sm text-gold-200">{w.name}</span>
              <time dateTime={w.createdAt} className="font-sans text-[0.65rem] text-ivory/40">
                {dateFmt.format(new Date(w.createdAt))}
              </time>
            </div>
          </li>
        ))}
      </ul>

      {!loading && !loadError && wishes.length === 0 && (
        <p className="mt-4 text-center font-display text-lg text-ivory/60 italic">Be the first to send your blessings ♡</p>
      )}
      {loadError && <p className="mt-4 text-center font-sans text-sm text-crimson-400">Couldn&apos;t load wishes right now.</p>}

      {hasMore && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => load(wishes.length)}
            disabled={loading}
            className="glass rounded-full px-8 py-3 font-sans text-[0.65rem] tracking-[0.3em] text-gold-200 uppercase transition hover:scale-105 disabled:opacity-60"
          >
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </Section>
  );
}
