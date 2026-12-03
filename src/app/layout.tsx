import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Archivo, Shantell_Sans } from "next/font/google";
import Bar from "@/components/Bar";
import Footer from "@/components/Footer";
import Heat from "@/components/Heat";
import Sill from "@/components/Sill";
import { site } from "@/data/site";
import "./globals.css";

/* Both typefaces are downloaded once, when the house is built, and then served
   from this site itself. A visitor's browser never asks another server for them.
   Archivo is one family with a width to it: wide for the voice, narrow for facts.
   Shantell Sans is a marker hand, used only for what would be written on a board. */
const voice = Archivo({
  variable: "--font-voice-face",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const hand = Shantell_Sans({
  variable: "--font-hand-face",
  subsets: ["latin"],
  axes: ["INFM"],
  display: "swap",
});

/* The tab icon: a door standing open, with the pilot light on. Drawn here, so it is not a file to fetch. */
const mark =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
  `<rect width="32" height="32" rx="5" fill="#15120f"/>` +
  `<path d="M8 26V7h17" fill="none" stroke="#efe9df" stroke-width="2.6" stroke-linecap="round"/>` +
  `<path d="M8 26A19 19 0 0 0 25 7" fill="none" stroke="${site.tone.onDark}" stroke-width="2" stroke-dasharray="2.5 3.5"/>` +
  `<circle cx="22.5" cy="24" r="2.8" fill="#3bc0df"/></svg>`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: the house of ${site.person}`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  /* Search engines: the switch is `indexable` in src/data/site.ts. */
  robots: site.indexable && site.ready ? { index: true, follow: true } : { index: false, follow: false },
  icons: { icon: [{ url: `data:image/svg+xml,${encodeURIComponent(mark)}`, type: "image/svg+xml" }] },
  openGraph: {
    type: "profile",
    siteName: site.name,
    title: `${site.name}: the house of ${site.person}`,
    description: site.description,
    url: "/",
    images: [{ url: "/assets/share/house.png", width: 1200, height: 630, alt: "The plan of a house, drawn in chalk on iron." }],
  },
  twitter: { card: "summary_large_image" },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15120f",
};

/* The six tone values, handed to the stylesheet. */
const tone = {
  "--tone-primary": site.tone.primary,
  "--tone-deep": site.tone.deep,
  "--tone-mid": site.tone.mid,
  "--tone-tint": site.tone.tint,
  "--tone-on-dark": site.tone.onDark,
  "--tone-on-dark-soft": site.tone.onDarkSoft,
} as CSSProperties;

/* Runs before the first paint, so the page arrives in the scheme and at the heat
   this device last chose, with no flash. It reads two words and nothing else.
   If either word is there, this visitor has been in before: the page is marked
   "arrived", and the board by the door stays shut. ?welcome=again opens it.
   Last, it says whether this device can take the walk on the first screen
   (data-walk): not at Low heat, not when the visitor asks for less motion or
   to save data, and only where the browser can draw in 3D. It keeps nothing. */
const arrive =
  `(function(){var d=document.documentElement;try{var s=localStorage.getItem("marketathlete-scheme"),` +
  `h=localStorage.getItem("marketathlete-heat");if(s==="asia"||s==="newyork")d.dataset.scheme=s;` +
  `if(h==="low"||h==="medium"||h==="high")d.dataset.heat=h;` +
  `if((s||h)&&!/[?&]welcome=again/.test(location.search))d.dataset.arrived=""}catch(e){d.dataset.arrived=""}` +
  `try{var c=navigator.connection;if(d.dataset.heat!=="low"&&!matchMedia("(prefers-reduced-motion: reduce)").matches` +
  `&&!(c&&c.saveData)&&window.WebGLRenderingContext)d.dataset.walk=""}catch(e){}})();`;

/* What a search engine is told about whose house this is. Only what Erkan publishes. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.person,
  alternateName: site.name,
  description: `${site.person} publishes as ${site.name}: a futures trader who streams live, a trading coach, and someone who trains.`,
  url: site.url,
  sameAs: [
    "https://www.youtube.com/@marketathlete",
    "https://x.com/market_athlete",
    "https://www.instagram.com/market.athlete/",
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang={site.language}
      className={`${voice.variable} ${hand.variable} antialiased`}
      style={tone}
      data-scheme="asia"
      data-heat="medium"
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: arrive }} />
        {site.ready ? (
          <>
            <a href="#main" className="skip">
              {site.ui.skip}
            </a>
            <Bar />
            <main id="main">{children}</main>
            <Footer />
            <Sill />
            <Heat ember={site.tone.onDark} chalk="#efe9df" />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
          </>
        ) : (
          <main id="main" className="frame holding">
            <p>{site.ui.holding}</p>
          </main>
        )}
      </body>
    </html>
  );
}
