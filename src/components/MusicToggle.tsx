"use client";

import { useAudio } from "./AudioProvider";

export default function MusicToggle() {
  const { playing, available, toggle } = useAudio();

  const label = playing
    ? "Mute music"
    : available
      ? "Play music"
      : "Music not loaded yet — tap to retry (/public/music/wedding-song.mp3)";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      aria-pressed={playing}
      className="glass glow-border fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full text-gold-300 transition hover:scale-105 active:scale-95 disabled:opacity-50 sm:right-6 sm:bottom-6"
    >
      {playing ? (
        <span className="flex h-5 items-end gap-[3px]" aria-hidden>
          {[0, 0.2, 0.4, 0.1].map((d, i) => (
            <span
              key={i}
              className="block h-full w-[3px] origin-bottom rounded-full bg-gold-300"
              style={{ animation: `eq 0.9s ease-in-out ${d}s infinite` }}
            />
          ))}
        </span>
      ) : (
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M11 5 6 9H3v6h3l5 4V5z" strokeLinejoin="round" />
          <path d="m16 9 5 6m0-6-5 6" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}
