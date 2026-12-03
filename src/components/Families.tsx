"use client";

import Section, { SectionHeading } from "./Section";
import TiltCard from "./TiltCard";
import { backgroundQuotes, wedding } from "@/data/wedding";

type Person = (typeof wedding)["groom"] | (typeof wedding)["bride"];

function FamilyCard({ role, person, delay }: { role: string; person: Person; delay: string }) {
  return (
    <div data-reveal data-reveal-delay={delay}>
      <TiltCard className="h-full p-8 text-center sm:p-10">
        <p className="eyebrow text-[0.6rem]">{role}</p>
        <h3 className="text-gold mt-3 font-script text-6xl">{person.name}</h3>
        <p className="mt-4 font-sans text-[0.65rem] tracking-[0.3em] text-ivory/50 uppercase">{person.relation}</p>
        <p className="mt-1 font-display text-xl text-ivory">{person.parents}</p>

        <div className="mt-6 border-t border-gold-400/20 pt-5">
          <p className="eyebrow text-[0.55rem] text-gold-400/80">Residence</p>
          <p className="mt-2 font-display text-lg text-ivory/85">{person.house}</p>
          <p className="font-sans text-sm text-ivory/55">{person.place}</p>
        </div>

        {person.grandparents.length > 0 && (
          <div className="mt-5 border-t border-gold-400/20 pt-5">
            <p className="eyebrow text-[0.55rem] text-gold-400/80">Grandparents</p>
            <p className="mt-2 font-display text-lg text-ivory/85">{person.grandparents.join(" & ")}</p>
          </div>
        )}
      </TiltCard>
    </div>
  );
}

export default function Families() {
  return (
    <Section id="families" quote={backgroundQuotes.families}>
      <SectionHeading eyebrow="With the blessings of" before="The" accent="Families" />
      <div className="grid items-stretch gap-8 md:grid-cols-[1fr_auto_1fr]">
        <FamilyCard role="The Groom" person={wedding.groom} delay="0" />
        <div data-reveal className="flex items-center justify-center text-2xl tracking-[0.5em] text-rosegold/70" aria-hidden>
          ✿
        </div>
        <FamilyCard role="The Bride" person={wedding.bride} delay="0.15" />
      </div>
    </Section>
  );
}
