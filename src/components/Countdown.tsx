"use client";

import { useEffect, useRef, useState } from "react";
import Section, { SectionHeading } from "./Section";
import TiltCard from "./TiltCard";
import { gsap } from "@/lib/gsap";
import { backgroundQuotes, wedding } from "@/data/wedding";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function diff(target: number): Parts {
  const ms = Math.max(0, target - Date.now());
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    minutes: Math.floor((ms / 60_000) % 60),
    seconds: Math.floor((ms / 1000) % 60),
  };
}

function Unit({ value, label }: { value: number | null; label: string }) {
  const numRef = useRef<HTMLSpanElement>(null);
  const prev = useRef<number | null>(null);

  useEffect(() => {
    if (value !== null && prev.current !== null && prev.current !== value && numRef.current) {
      gsap.fromTo(numRef.current, { yPercent: -40, autoAlpha: 0, rotationX: 70 }, { yPercent: 0, autoAlpha: 1, rotationX: 0, duration: 0.5, ease: "back.out(2)" });
    }
    prev.current = value;
  }, [value]);

  return (
    <TiltCard className="flex aspect-square flex-col items-center justify-center p-3" max={14}>
      <span ref={numRef} className="text-gold font-display text-4xl font-medium lining-nums tabular-nums sm:text-6xl">
        {value === null ? "--" : String(value).padStart(2, "0")}
      </span>
      <span className="eyebrow mt-2 text-[0.55rem] sm:text-[0.65rem]">{label}</span>
    </TiltCard>
  );
}

export default function Countdown() {
  const target = new Date(wedding.event.startISO).getTime();
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    setParts(diff(target));
    const id = setInterval(() => setParts(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const done = parts !== null && parts.days + parts.hours + parts.minutes + parts.seconds === 0;

  return (
    <Section id="countdown" quote={backgroundQuotes.countdown}>
      <SectionHeading eyebrow="Counting down to the Nikkah" before="The" accent="Blessed" after="Day" />
      <div data-reveal className="mx-auto grid max-w-3xl grid-cols-4 gap-3 sm:gap-6">
        <Unit value={parts?.days ?? null} label="Days" />
        <Unit value={parts?.hours ?? null} label="Hours" />
        <Unit value={parts?.minutes ?? null} label="Minutes" />
        <Unit value={parts?.seconds ?? null} label="Seconds" />
      </div>
      <p data-reveal className="mt-10 text-center font-display text-lg text-ivory/75 italic">
        {done ? "Alhamdulillah — the blessed day is here!" : `${wedding.event.dayName}, ${wedding.event.dateLong} · ${wedding.event.time}`}
      </p>
    </Section>
  );
}
