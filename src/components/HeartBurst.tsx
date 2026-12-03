"use client";

import { useEffect } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const GLYPHS = ["♥", "♡", "❤", "✦"];
const COLORS = ["#f0d38a", "#e8b4a0", "#e0446d", "#c084fc", "#d4af37"];

/** Tap/click anywhere (outside form fields) to release a little burst of floating hearts. */
export default function HeartBurst() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [data-no-burst]")) return;

      const count = 7;
      for (let i = 0; i < count; i++) {
        const el = document.createElement("span");
        el.textContent = GLYPHS[i % GLYPHS.length];
        el.setAttribute("aria-hidden", "true");
        Object.assign(el.style, {
          position: "fixed",
          left: `${e.clientX}px`,
          top: `${e.clientY}px`,
          pointerEvents: "none",
          zIndex: "60",
          color: COLORS[i % COLORS.length],
          fontSize: `${12 + Math.random() * 14}px`,
          textShadow: "0 0 12px rgba(240,211,138,.6)",
          willChange: "transform, opacity",
        });
        document.body.appendChild(el);

        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const dist = 40 + Math.random() * 60;
        gsap.fromTo(
          el,
          { xPercent: -50, yPercent: -50, scale: 0.2, opacity: 1, rotation: 0 },
          {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist - 70 - Math.random() * 60,
            rotation: (Math.random() - 0.5) * 90,
            scale: 1,
            opacity: 0,
            duration: 1.3 + Math.random() * 0.5,
            ease: "power2.out",
            onComplete: () => el.remove(),
          },
        );
      }
    };

    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return null;
}
