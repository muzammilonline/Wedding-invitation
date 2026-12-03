"use client";

import { useCallback, useEffect, useState } from "react";
import { AudioProvider, useAudio } from "./AudioProvider";
import Closing from "./Closing";
import Countdown from "./Countdown";
import EnvelopeGate from "./EnvelopeGate";
import EventDetails from "./EventDetails";
import Families from "./Families";
import Guestbook from "./Guestbook";
import HeartBurst from "./HeartBurst";
import HeartsScene from "./HeartsScene";
import Hero from "./Hero";
import Invitation from "./Invitation";
import MusicToggle from "./MusicToggle";
import Venue from "./Venue";
import { ScrollTrigger } from "@/lib/gsap";

function Experience() {
  const { start } = useAudio();
  const [opened, setOpened] = useState(false);
  const [gateKey, setGateKey] = useState(0);

  useEffect(() => {
    document.body.classList.toggle("gate-locked", !opened);
    if (opened) requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [opened]);

  const handleOpened = useCallback(() => setOpened(true), []);

  const reopen = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setGateKey((k) => k + 1);
    setOpened(false);
  }, []);

  return (
    <>
      <HeartsScene />
      <HeartBurst />
      {!opened && <EnvelopeGate key={gateKey} onStart={start} onOpened={handleOpened} />}

      <main className="relative">
        <Hero opened={opened} />
        <Invitation />
        <Countdown />
        <EventDetails />
        <Venue />
        <Families />
        <Guestbook />
        <Closing onReopen={reopen} />
      </main>

      {opened && <MusicToggle />}
    </>
  );
}

export default function InvitationShell() {
  return (
    <AudioProvider>
      <Experience />
    </AudioProvider>
  );
}
