import type { Metadata, Viewport } from "next";
import { Amiri, Cormorant_Garamond, Great_Vibes, Jost } from "next/font/google";
import { wedding } from "@/data/wedding";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--nf-cormorant",
  display: "swap",
});
const vibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--nf-vibes", display: "swap" });
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--nf-jost", display: "swap" });
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--nf-amiri", display: "swap" });

const title = `${wedding.groom.name} & ${wedding.bride.name} | ${wedding.event.dateLong}`;
const description = `You are warmly invited to the ${wedding.event.title} of ${wedding.groom.name} & ${wedding.bride.name} — ${wedding.event.dayName}, ${wedding.event.dateLong}, ${wedding.event.time} at ${wedding.event.venue}, ${wedding.event.city}.`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = {
  themeColor: "#1c0829",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${vibes.variable} ${jost.variable} ${amiri.variable}`}>
      <body className="gate-locked">{children}</body>
    </html>
  );
}
