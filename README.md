# Ajmal & Hiba Fathima — Digital Wedding Invitation

A luxury, animated wedding invitation built with **Next.js (App Router) · TypeScript · Tailwind CSS v4 · GSAP · Three.js**, ready for free deployment on Vercel.

## Features

- ✉️ **Envelope gate.** A sealed envelope opens with a 3D flap animation, and opening it starts the music.
- 💖 **Three.js ambient layer.** Floating 3D metallic hearts and gold sparkles with mouse and scroll parallax. It pauses when the tab is hidden and respects `prefers-reduced-motion`.
- 🃏 **GSAP interactions.** 3D tilt and glare cards, scroll-triggered 3D reveals, parallax background quotes, a flip countdown, and click-anywhere heart bursts.
- 🎵 **Floating music toggle.** Mute and unmute from a button in the corner.
- 📅 **Countdown, event card, map.** Includes Google Calendar and Apple/.ics calendar buttons and an embedded Google Map.
- 💌 **Guestbook (Blessings & Duas).** Name and wish form, a live list, and Load more. It has a honeypot field, a per-IP rate limit, and optional moderation.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (type-checks too)
```

## ✏️ Editing content

All names, dates, venue, verses and background quotes live in **`src/data/wedding.ts`**.

## 🎵 Adding your music

Drop your MP3 at:

```
public/music/wedding-song.mp3
```

The filename must match exactly. A 1–3 minute loop of around 3–5 MB works best. It plays when the guest opens the envelope, because browsers block autoplay before user interaction. If the file is missing, the music button is disabled and nothing else breaks.

## 💌 Guestbook storage

| Environment | Where wishes are stored |
| --- | --- |
| Supabase env vars set | Supabase Postgres (persistent, free tier) ✅ recommended for production |
| Local dev, no env vars | `data/wishes.json` |
| Vercel, no env vars | In memory only. Wishes reset on cold starts and redeploys |

### Set up Supabase (free, about 5 minutes)

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, then paste and run [`supabase/schema.sql`](supabase/schema.sql).
3. Under **Project Settings → API**, copy the **Project URL** and the **service_role** key.
4. Add them as environment variables, locally in `.env.local` (see `.env.example`) and in **Vercel → Project → Settings → Environment Variables**:
   ```
   SUPABASE_URL=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
5. Redeploy.

The service-role key is only used server-side in `src/app/api/wishes/route.ts` and is never sent to the browser. Row Level Security is enabled with no public policies, so the table can't be reached directly from the client.

**Moderation (optional):** set `WISHES_REQUIRE_APPROVAL=true`. New wishes are then saved with `approved = false`. Flip them to `true` in Supabase's Table Editor to publish them.

## 🚀 Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In [vercel.com/new](https://vercel.com/new), import the repo. The framework is auto-detected as Next.js, and no settings need changing.
3. Add the Supabase env vars (optional but recommended), then deploy.

## Project structure

```
src/
  app/
    api/wishes/route.ts   # GET (paginated) / POST guestbook API
    layout.tsx            # fonts, metadata
    page.tsx              # renders <InvitationShell />
    globals.css           # Tailwind v4 theme + glass/gold utilities
    icon.svg              # favicon
  components/
    InvitationShell.tsx   # composes everything, gate + audio state
    EnvelopeGate.tsx      # opening envelope
    HeartsScene.tsx       # Three.js floating hearts
    HeartBurst.tsx        # click/tap heart bursts
    TiltCard.tsx          # GSAP 3D tilt glass card
    Section.tsx           # section shell, reveals, background quotes
    AudioProvider.tsx     # music state  ← MUSIC_SRC lives here
    MusicToggle.tsx       # floating mute/unmute button
    Hero, Invitation, Countdown, EventDetails, Venue, Families, Guestbook, Closing
  data/wedding.ts         # ← all invitation content
  hooks/useReveal.ts      # ScrollTrigger reveal + parallax hook
  lib/gsap.ts             # GSAP + ScrollTrigger registration
  lib/wishes-store.ts     # Supabase / JSON / memory storage
data/wishes.json          # local dev guestbook store
supabase/schema.sql       # one-time DB setup
public/music/             # ← put wedding-song.mp3 here
```

---

© Lovingly Crafted: Muzammil Mohamed
