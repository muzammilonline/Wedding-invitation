/**
 * All invitation content lives here — edit this file to change names,
 * dates, venue or wording. Nothing else needs touching.
 */
export const wedding = {
  monogram: "A & H",
  shortNames: "Ajmal & Hiba",

  groom: {
    name: "Ajmal",
    relation: "Son of",
    parents: "Mr. P. B. Abdulu & Mrs. Bushara Abdulu",
    grandparents: ["Late Bavu", "Late Nachu Bavu"],
    house: "Puthiyaveettil House",
    place: "Koorikuzhi, Kaipamangalam",
  },

  bride: {
    name: "Hiba Fathima",
    relation: "Daughter of",
    parents: "Mr. Noushad & Mrs. Sulaikha Noushad",
    grandparents: [] as string[],
    house: "Kizhakkevalappil House",
    place: "Koorikuzhi, Kaipamangalam",
  },

  bismillah: {
    arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    english: "In the name of Allah, the Most Gracious, the Most Merciful",
  },

  event: {
    title: "Nikkah",
    subtitle: "Nikkah ceremony & lunch",
    dayName: "Monday",
    dateLong: "28 December 2026",
    dateDots: "28 · 12 · 2026",
    hijri: "19 Rajab 1448",
    time: "11:30 AM",
    /** ISO with Indian Standard Time offset — drives countdown + calendar. */
    startISO: "2026-12-28T11:30:00+05:30",
    endISO: "2026-12-28T15:00:00+05:30",
    venue: "Grand Auditorium",
    address: "Kaipamangalam-12, Kerala, India",
    city: "Kaipamangalam, Kerala",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Grand+Auditorium+Kaipamangalam+Kerala",
    mapsEmbed:
      "https://maps.google.com/maps?q=Grand+Auditorium+Kaipamangalam+Kerala&z=15&output=embed",
  },

  closingVerse: {
    arabic: "وَخَلَقْنَاكُمْ أَزْوَاجًا",
    english: "And We created you in pairs.",
    source: "Surah An-Naba · 78 : 8",
  },

  footerCredit: "© Lovingly Crafted: Muzammil Mohamed",
} as const;

/** Romantic quotes layered softly behind each section. */
export const backgroundQuotes = {
  hero: "Two souls, one heart",
  invitation: "Love is composed of a single soul inhabiting two bodies",
  countdown: "Every moment brings us closer",
  event: "A day to cherish, together",
  venue: "Whatever our souls are made of, his and mine are the same",
  families: "They are a garment for you, and you are a garment for them",
  wishes: "Your presence, our greatest blessing",
  closing: "And We created you in pairs",
} as const;
