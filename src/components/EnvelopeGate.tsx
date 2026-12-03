"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { wedding } from "@/data/wedding";

type Props = {
  /** Called synchronously on click (inside the user gesture) — used to start music. */
  onStart: () => void;
  /** Called once the opening animation finishes. */
  onOpened: () => void;
};

/** Full-screen sealed envelope that opens with a 3D flap animation. */
export default function EnvelopeGate({ onStart, onOpened }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-gate-in]", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.12, ease: "power3.out" });
      gsap.fromTo("[data-gate-button]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, delay: 0.5, ease: "power3.out" });
      gsap.from("[data-envelope]", { autoAlpha: 0, rotationX: 35, y: 40, transformPerspective: 1000, duration: 1.3, ease: "power3.out" });
      if (!prefersReducedMotion()) {
        gsap.to("[data-envelope]", { y: -8, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.3 });
      }
    }, root);
    return () => ctx.revert();
  }, []);

  const open = () => {
    if (busy.current) return;
    busy.current = true;
    onStart();

    const root = rootRef.current;
    if (!root || prefersReducedMotion()) {
      onOpened();
      return;
    }
    const q = gsap.utils.selector(root);
    gsap.killTweensOf(q("[data-envelope]"));
    gsap
      .timeline({ defaults: { ease: "power3.inOut" }, onComplete: onOpened })
      .to(q("[data-gate-button]"), { autoAlpha: 0, y: 10, duration: 0.3 })
      .to(q("[data-seal]"), { scale: 0, rotation: 90, autoAlpha: 0, duration: 0.45, ease: "back.in(2)" }, "<")
      .to(q("[data-flap]"), { rotationX: 180, duration: 0.8, transformPerspective: 900 })
      .set(q("[data-flap]"), { zIndex: 1 })
      .to(q("[data-letter]"), { yPercent: -58, duration: 0.9, ease: "power2.out" })
      .to(q("[data-envelope]"), { scale: 1.12, duration: 0.7 }, "+=0.15")
      .to(root, { autoAlpha: 0, duration: 0.8 }, "<0.2");
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Wedding invitation envelope"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 overflow-hidden bg-plum-950/85 px-6 backdrop-blur-md"
    >
      <div className="text-center">
        <p data-gate-in className="eyebrow">
          You&apos;re invited
        </p>
        <p data-gate-in className="mt-4 font-display text-2xl font-light text-ivory/90 italic sm:text-3xl">
          A little envelope. A lifetime of love.
        </p>
      </div>

      {/* Envelope */}
      <div data-envelope className="relative aspect-[3/2] w-[min(86vw,420px)]" style={{ perspective: 1000 }}>
        {/* back */}
        <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-crimson-600 via-crimson-800 to-royal-800 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]" />
        {/* letter */}
        <div
          data-letter
          className="absolute inset-x-[7%] top-[6%] bottom-[8%] z-[2] flex flex-col items-center justify-center rounded-xl bg-linear-to-b from-ivory to-[#f3e3cf] text-center text-plum-900 shadow-lg"
        >
          <p className="font-sans text-[0.6rem] tracking-[0.35em] text-crimson-600 uppercase">The Nikkah of</p>
          <p className="mt-1 font-script text-4xl text-royal-800 sm:text-5xl">{wedding.shortNames}</p>
          <p className="mt-1 font-display text-sm tracking-[0.3em] text-crimson-800">{wedding.event.dateDots}</p>
        </div>
        {/* front pocket */}
        <div
          className="absolute inset-0 z-[3] rounded-2xl bg-linear-to-t from-crimson-800 via-crimson-600 to-[#b8204d]"
          style={{ clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)" }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-[3] rounded-2xl border border-gold-400/40"
          aria-hidden
        />
        {/* flap */}
        <div
          data-flap
          className="absolute inset-x-0 top-0 z-[4] h-[56%] origin-top rounded-t-2xl bg-linear-to-b from-[#c0285a] to-crimson-800"
          style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", backfaceVisibility: "visible" }}
        />
        {/* wax seal */}
        <div
          data-seal
          className="absolute top-[56%] left-1/2 z-[5] grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#f7e7b4,#d4af37_45%,#8a6a1c)] font-script text-2xl text-crimson-800 shadow-[0_6px_20px_rgba(0,0,0,0.5),inset_0_-3px_6px_rgba(0,0,0,0.3)]"
        >
          {wedding.monogram.replace(/\s/g, "")}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          data-gate-button
          onClick={open}
          className="glass glow-border invisible rounded-full px-9 py-3.5 font-sans text-xs tracking-[0.35em] text-gold-200 uppercase opacity-0 transition-[color,box-shadow] hover:text-white hover:shadow-[0_0_30px_rgba(212,175,55,0.45)]"
        >
          Open Invitation ↗
        </button>
        <p data-gate-in className="font-display text-sm tracking-[0.4em] text-gold-300/80">
          {wedding.event.dateDots}
        </p>
      </div>
    </div>
  );
}
