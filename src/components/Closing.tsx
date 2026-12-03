"use client";

import Section from "./Section";
import { backgroundQuotes, wedding } from "@/data/wedding";

export default function Closing({ onReopen }: { onReopen: () => void }) {
  const v = wedding.closingVerse;
  return (
    <>
      <Section id="closing" quote={backgroundQuotes.closing} className="pb-12">
        <div className="text-center">
          <p data-reveal dir="rtl" lang="ar" className="font-arabic text-4xl text-gold-300 sm:text-5xl">
            {v.arabic}
          </p>
          <p data-reveal className="mt-4 font-display text-2xl text-ivory/85 italic">
            “{v.english}”
          </p>
          <p data-reveal className="eyebrow mt-3 text-[0.6rem] text-gold-400/80">
            {v.source}
          </p>

          <p data-reveal className="mt-16 font-display text-lg text-ivory/70">
            With love &amp; duas from the families of
            <br />
            <span className="text-gold-200">{wedding.groom.parents}</span>
            <br />&amp;
            <br />
            <span className="text-gold-200">{wedding.bride.parents}</span>
          </p>
          <p data-reveal className="text-gold mt-8 font-script text-6xl sm:text-7xl">
            {wedding.shortNames}
          </p>
          <p data-reveal className="mt-3 font-sans text-xs tracking-[0.35em] text-ivory/55 uppercase">
            {wedding.event.dateDots} · {wedding.event.city}
          </p>
          <p data-reveal className="mt-6 font-display text-lg text-ivory/70 italic">
            We can&apos;t wait to celebrate with you.
          </p>

          <div data-reveal className="mt-10 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onReopen}
              className="glass rounded-full px-6 py-3 font-sans text-[0.65rem] tracking-[0.3em] text-gold-200 uppercase transition hover:scale-105"
            >
              ✉ Open the envelope again
            </button>
            <a href="#top" className="glass rounded-full px-6 py-3 font-sans text-[0.65rem] tracking-[0.3em] text-gold-200 uppercase transition hover:scale-105">
              ↑ Back to top
            </a>
          </div>
        </div>
      </Section>

      <footer className="relative z-10 border-t border-gold-400/15 px-5 pt-8 pb-24 text-center sm:pb-8">
        <p className="font-display text-sm tracking-wide text-gold-200/80">{wedding.footerCredit}</p>
      </footer>
    </>
  );
}
