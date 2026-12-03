"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

/**
 * 🎵 BACKGROUND MUSIC
 * Drop your song at:  /public/music/wedding-song.mp3
 * (exact filename). It starts when the guest opens the envelope, since browsers
 * block autoplay until the user interacts. If the file is missing,
 * the music button shows a hint and nothing else breaks.
 */
export const MUSIC_SRC = "/music/wedding-song.mp3";

type AudioState = {
  playing: boolean;
  available: boolean;
  start: () => void;
  toggle: () => void;
};

const AudioContext = createContext<AudioState | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.55;
    audio.preload = "auto";
    const onPlaying = () => {
      setAvailable(true);
      setPlaying(true);
    };
    const onPause = () => setPlaying(false);
    const onCanPlay = () => setAvailable(true);
    const onError = () => {
      setAvailable(false);
      setPlaying(false);
    };
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("error", onError);
    audio.src = MUSIC_SRC;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("error", onError);
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, []);

  /** Must be called from a click/tap so it counts as a user gesture. */
  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // An earlier load failed (e.g. the MP3 was added while the page was open) — retry fresh.
    if (audio.error) {
      audio.src = `${MUSIC_SRC}?retry=${Date.now()}`;
      audio.load();
    }
    audio.muted = false;
    audio.play().catch((err: unknown) => {
      console.warn("[music] play() was rejected:", err);
      setPlaying(false);
    });
  }, []);

  const start = play;

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else audio.pause();
  }, [play]);

  return (
    <AudioContext.Provider value={{ playing, available, start, toggle }}>{children}</AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error("useAudio must be used inside <AudioProvider>");
  return ctx;
}
