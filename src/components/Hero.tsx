"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { backgroundQuotes, wedding } from "@/data/wedding";

/** Hero animates in once the envelope has been opened. */
export default function Hero({ opened }: { opened: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-hero]", { autoAlpha: 0, y: 30 });
      gsap.set("[data-hero-name]", { autoAlpha: 0, y: 60, rotationX: -50, transformPerspective: 800 });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (!root || !opened) return;
    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to("[data-hero]", { autoAlpha: 1, y: 0, duration: reduce ? 0.01 : 1, stagger: 0.1 })
        .to("[data-hero-name]", { autoAlpha: 1, y: 0, rotationX: 0, duration: reduce ? 0.01 : 1.1, stagger: 0.15 }, "-=1.3");
      if (!reduce) {
        gsap.to("[data-hero-inner]", {
          yPercent: 18,
          autoAlpha: 0.2,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
        });
      }
    }, root);
    return () => ctx.revert();
  }, [opened]);

  return (
    <section ref={ref} id="top" className="relative z-10 flex min-h-dvh items-center justify-center overflow-hidden px-5 py-20">
      <p
        aria-hidden
        className="pointer-events-none absolute top-[12%] left-1/2 w-full -translate-x-1/2 text-center font-script text-7xl text-rosegold/[0.06] select-none sm:text-9xl"
      >
        {backgroundQuotes.hero}
      </p>

      <div data-hero-inner className="flex flex-col items-center text-center">
        <p data-hero dir="rtl" lang="ar" className="font-arabic text-3xl text-gold-300 sm:text-4xl">
          {wedding.bismillah.arabic}
        </p>
        <p data-hero className="mt-3 font-display text-sm text-ivory/70 italic sm:text-base">
          {wedding.bismillah.english}
        </p>

        <p data-hero className="eyebrow mt-12">
          Together with our families
        </p>
        <p data-hero className="mt-3 font-display text-lg font-light text-ivory/85 sm:text-xl">
          we joyfully invite you to celebrate our Nikkah
        </p>

        <h1 className="my-8 flex flex-col items-center leading-none" style={{ perspective: 800 }}>
          <span data-hero-name className="text-gold font-script text-7xl drop-shadow-[0_0_25px_rgba(212,175,55,0.35)] sm:text-8xl md:text-9xl">
            {wedding.groom.name}
          </span>
          <span data-hero-name className="my-2 font-display text-2xl text-rosegold italic sm:text-3xl">
            &amp;
          </span>
          <span data-hero-name className="text-gold font-script text-7xl drop-shadow-[0_0_25px_rgba(212,175,55,0.35)] sm:text-8xl md:text-9xl">
            {wedding.bride.name}
          </span>
        </h1>

        <div data-hero className="glass glow-border rounded-full px-6 py-3 sm:px-8">
          <p className="font-sans text-[0.7rem] tracking-[0.3em] text-gold-200 uppercase sm:text-xs">
            {wedding.event.dayName} · {wedding.event.dateLong}
          </p>
        </div>
        <p data-hero className="mt-4 font-display text-base text-ivory/80 italic">
          {wedding.event.hijri} · {wedding.event.time} · {wedding.event.subtitle}
        </p>
        <p data-hero className="mt-1 font-sans text-xs tracking-[0.25em] text-ivory/60 uppercase">
          {wedding.event.venue}, {wedding.event.city}
        </p>

        <a data-hero href="#invitation" className="mt-14 flex flex-col items-center gap-2 text-gold-300/80" aria-label="Scroll to explore">
          <span className="eyebrow text-[0.6rem]">Scroll to explore</span>
          <span className="relative h-9 w-5 rounded-full border border-gold-300/50">
            <span className="absolute top-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-gold-300" style={{ animation: "scroll-cue 1.8s ease-in-out infinite" }} />
          </span>
        </a>
      </div>
    </section>
  );
}
