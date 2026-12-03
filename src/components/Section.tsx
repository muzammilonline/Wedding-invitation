"use client";

import { useReveal } from "@/hooks/useReveal";

type Props = {
  id: string;
  quote?: string;
  children: React.ReactNode;
  className?: string;
};

/** Section shell: scroll reveals + a large romantic quote drifting softly behind the content. */
export default function Section({ id, quote, children, className = "" }: Props) {
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} id={id} className={`relative z-10 overflow-hidden px-5 py-24 sm:py-32 ${className}`}>
      {quote && (
        <p
          data-parallax
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 px-4 text-center font-script text-6xl leading-tight text-rosegold/[0.07] select-none sm:text-8xl lg:text-9xl"
        >
          {quote}
        </p>
      )}
      <div className="mx-auto max-w-5xl">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  before,
  accent,
  after,
}: {
  eyebrow: string;
  before: string;
  accent: string;
  after?: string;
}) {
  return (
    <div className="mb-14 text-center" data-reveal>
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h2 className="font-display text-4xl font-light text-ivory sm:text-5xl">
        {before} <em className="text-gold font-medium">{accent}</em> {after}
      </h2>
      <Divider />
    </div>
  );
}

export function Divider({ label }: { label?: string }) {
  return (
    <div className="mx-auto mt-6 flex max-w-xs items-center justify-center gap-3 text-gold-400" aria-hidden={!label}>
      <span className="h-px flex-1 bg-linear-to-r from-transparent to-gold-400/70" />
      {label ? <span className="eyebrow">{label}</span> : <span className="text-xs">✦</span>}
      <span className="h-px flex-1 bg-linear-to-l from-transparent to-gold-400/70" />
    </div>
  );
}
