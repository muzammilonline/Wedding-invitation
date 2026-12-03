"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Scroll-triggered 3D reveals for every `[data-reveal]` child, plus a slow
 * parallax drift for every `[data-parallax]` child of the returned ref.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((item) => {
        gsap.from(item, {
          autoAlpha: 0,
          y: reduce ? 0 : 60,
          rotationX: reduce ? 0 : -18,
          transformPerspective: 900,
          transformOrigin: "50% 100%",
          duration: 1.15,
          ease: "power3.out",
          delay: Number(item.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: item, start: "top 88%", once: true },
        });
      });

      if (!reduce) {
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((q) => {
          gsap.fromTo(
            q,
            { yPercent: -25, rotate: -3 },
            {
              yPercent: 25,
              rotate: 3,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 1 },
            },
          );
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return ref;
}
