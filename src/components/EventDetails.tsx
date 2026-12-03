"use client";

import Section, { SectionHeading } from "./Section";
import TiltCard from "./TiltCard";
import { backgroundQuotes, wedding } from "@/data/wedding";

const toUtcStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

const calTitle = `${wedding.event.title} of ${wedding.groom.name} & ${wedding.bride.name}`;
const calLocation = `${wedding.event.venue}, ${wedding.event.address}`;
const calDetails = `${wedding.event.subtitle}. We can't wait to celebrate with you!`;

const googleCalUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(calTitle)}` +
  `&dates=${toUtcStamp(wedding.event.startISO)}/${toUtcStamp(wedding.event.endISO)}` +
  `&details=${encodeURIComponent(calDetails)}` +
  `&location=${encodeURIComponent(calLocation)}`;

function downloadIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "BEGIN:VEVENT",
    `UID:${toUtcStamp(wedding.event.startISO)}-nikkah@wedding-invitation`,
    `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
    `DTSTART:${toUtcStamp(wedding.event.startISO)}`,
    `DTEND:${toUtcStamp(wedding.event.endISO)}`,
    `SUMMARY:${calTitle}`,
    `DESCRIPTION:${calDetails}`,
    `LOCATION:${calLocation.replace(/,/g, "\\,")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "nikkah-invitation.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const btn =
  "glass rounded-full px-5 py-2.5 font-sans text-[0.65rem] tracking-[0.3em] text-gold-200 uppercase transition hover:scale-105 hover:text-white active:scale-95";

export default function EventDetails() {
  const e = wedding.event;
  const rows = [
    { label: "Date", value: `${e.dayName}, ${e.dateLong}`, sub: e.hijri },
    { label: "Time", value: e.time, sub: "onwards" },
    { label: "Venue", value: e.venue, sub: e.address },
  ];

  return (
    <Section id="celebration" quote={backgroundQuotes.event}>
      <SectionHeading eyebrow="The celebration" before="A day to" accent="cherish" after="together" />

      <div data-reveal>
        <TiltCard className="mx-auto max-w-2xl p-8 sm:p-12" max={7}>
          <div className="flex items-center justify-between">
            <span className="font-display text-5xl text-gold-400/40 lining-nums">01</span>
            <span className="eyebrow rounded-full border border-gold-400/30 px-4 py-1.5 text-[0.6rem]">✦ The {e.title} ✦</span>
          </div>
          <h3 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">
            The <em className="text-gold">{e.title}</em>
          </h3>
          <p className="mt-2 font-display text-lg text-ivory/70 italic">Join us for the {e.subtitle.toLowerCase()}</p>

          <dl className="mt-8 grid gap-6 sm:grid-cols-3">
            {rows.map((r) => (
              <div key={r.label} className="border-t border-gold-400/20 pt-4">
                <dt className="eyebrow text-[0.6rem]">{r.label}</dt>
                <dd className="mt-2 font-display text-xl text-ivory">{r.value}</dd>
                <dd className="font-sans text-xs text-ivory/55">{r.sub}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer" className={btn}>
              Location ↗
            </a>
            <a href={googleCalUrl} target="_blank" rel="noopener noreferrer" className={btn}>
              Google Cal
            </a>
            <button type="button" onClick={downloadIcs} className={btn}>
              Apple Cal
            </button>
          </div>
        </TiltCard>
      </div>
    </Section>
  );
}
