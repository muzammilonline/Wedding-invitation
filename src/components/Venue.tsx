"use client";

import Section, { SectionHeading } from "./Section";
import { backgroundQuotes, wedding } from "@/data/wedding";

export default function Venue() {
  const e = wedding.event;
  return (
    <Section id="venue" quote={backgroundQuotes.venue}>
      <SectionHeading eyebrow="Find the venue" before="The" accent="Venue" />
      <div data-reveal className="glass glow-border mx-auto max-w-3xl overflow-hidden rounded-3xl">
        <div className="relative aspect-[16/10] w-full sm:aspect-[16/8]">
          <iframe
            title={`Map to ${e.venue}`}
            src={e.mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0 opacity-90 [filter:grayscale(0.3)_contrast(1.05)_hue-rotate(-10deg)]"
          />
        </div>
        <div className="flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-display text-2xl text-ivory">{e.venue}</p>
            <p className="font-sans text-sm text-ivory/60">{e.address}</p>
          </div>
          <a
            href={e.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass rounded-full px-6 py-3 font-sans text-[0.65rem] tracking-[0.3em] text-gold-200 uppercase transition hover:scale-105 hover:text-white"
          >
            Get directions ↗
          </a>
        </div>
      </div>
    </Section>
  );
}
