"use client";

import Section, { Divider, SectionHeading } from "./Section";
import TiltCard from "./TiltCard";
import { backgroundQuotes, wedding } from "@/data/wedding";

export default function Invitation() {
  const { groom, bride } = wedding;
  return (
    <Section id="invitation" quote={backgroundQuotes.invitation}>
      <SectionHeading eyebrow="Your presence · Our greatest blessing" before="An invitation" accent="from the heart" />

      <div data-reveal>
        <TiltCard className="mx-auto max-w-3xl p-8 text-center sm:p-14" max={6}>
          <p className="font-display text-2xl text-gold-200 italic">Assalamu Alaikkum</p>
          <p className="mt-6 font-display text-lg leading-relaxed font-light text-ivory/85 sm:text-xl">
            With the blessings of Almighty Allah, <span className="text-gold-200">{groom.parents}</span> and{" "}
            <span className="text-gold-200">{bride.parents}</span> cordially invite you and your family to witness the
            marriage of their beloved children
          </p>

          <p className="mt-8 font-script text-5xl text-rosegold sm:text-6xl">
            {groom.name} <span className="font-display text-3xl italic">&amp;</span> {bride.name}
          </p>

          <Divider label="Insha Allah" />

          <p className="mt-6 font-display text-lg text-ivory/80">
            on <span className="text-gold-200">{wedding.event.dayName}, {wedding.event.dateLong}</span> at{" "}
            <span className="text-gold-200">{wedding.event.time}</span>
            <br />
            {wedding.event.venue}, {wedding.event.city}
          </p>
        </TiltCard>
      </div>

      <blockquote data-reveal data-reveal-delay="0.15" className="mx-auto mt-16 max-w-2xl text-center">
        <p className="font-display text-xl leading-relaxed text-ivory/75 italic sm:text-2xl">
          “And among His signs is that He created for you spouses from among yourselves, that you may find tranquillity
          in them; and He placed between you affection and mercy.”
        </p>
        <footer className="eyebrow mt-4 text-[0.65rem] text-gold-400/80">Surah Ar-Rum · 30 : 21</footer>
      </blockquote>
    </Section>
  );
}
