import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Archivo, Shantell_Sans } from "next/font/google";
import Bar from "@/components/Bar";
import Footer from "@/components/Footer";
import Heat from "@/components/Heat";
import Scroll from "@/components/Scroll";
import Sill from "@/components/Sill";
import { prefix, remembers, welcomeRound } from "@/data/remembers";
import { site } from "@/data/site";
import { at, base } from "@/util/base";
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

/* The tab icon is Erkan's mark with a clear ground, whole: drawn sharp (SVG) for browsers that take one, and as
   pictures for the rest (favicon.ico: 16, 32 and 48 px; apple-touch-icon.png: 180 px, for a phone's home
   screen). All three are this site's own files. The icons that came before (the mark on its black square, and
   the door before that) are kept in retired/. */

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: the house of ${site.person}`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  /* Search engines: the switch is `indexable` in src/data/site.ts. A build served from a folder (the preview, an
     earlier version) is never for listing, whatever the switch says. */
  robots: site.indexable && site.ready && !base ? { index: true, follow: true } : { index: false, follow: false },
  icons: {
    icon: [
      { url: at("/favicon.ico"), sizes: "48x48" },
      { url: at(site.markPicture.clear), type: "image/svg+xml" },
    ],
    apple: [{ url: at("/apple-touch-icon.png"), sizes: "180x180" }],
  },
  /* A phone that saves the house to its home screen reads this: Erkan's mark on the house's ground, to fill
     Android's own shape (14 December 2026). */
  manifest: at("/manifest.webmanifest"),
  openGraph: {
    type: "profile",
    siteName: site.name,
    title: `${site.name}: the house of ${site.person}`,
    description: site.description,
    url: "/",
    images: [{ url: at(site.share.src), width: site.share.width, height: site.share.height, alt: site.share.alt }],
  },
  twitter: { card: "summary_large_image" },
  referrer: "no-referrer",
};

/*
 * colorScheme tells the browser, before any style has arrived, that this page is dark: the house arrives in the
 * Asia scheme for everyone. Without it a device set to light shows a white blank for a moment before the first
 * paint. A visitor who chose New York is told apart by the small script below, which says "light" in time.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15120f",
  colorScheme: "dark",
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
   this device last chose, with no flash (for New York it also tells the browser
   the page is light, before the stylesheet can). It reads three words and nothing else.
   If the scheme or the heat is there, and the board's round is this round
   (welcomeRound in src/data/remembers.ts), this visitor has been in before: the page
   is marked "arrived", and the board by the door stays shut. A visitor from an
   earlier round is shown the board once more. ?welcome=again opens it.
   (The record of changes shares this address but keeps its own word, so having
   seen its welcome does not shut this board, nor the other way round.)

   First it asks whether the house may remember at all (src/data/remembers.ts).
   If this device keeps the answer "no", or the browser sends the Global Privacy
   Control signal, the house reads nothing: it clears everything kept under its
   name except that answer, marks the page data-remember="no" so nothing is kept
   again, and arrives in its own light and heat.

   The board then greets each visit once. With nothing kept, the house tells a
   visit that is already under way from two things the browser itself knows:
   that this page was reloaded or come back to, or that an earlier page in this
   tab was a page of the house. Only then is the page marked "arrived". Where a
   browser cannot say, the board opens again, which is the gentler mistake.

   Last, it says whether this device can take the walk on the first screen
   (data-walk): not at Low heat, not when the visitor asks for less motion or
   to save data, and only where the browser can draw in 3D. It keeps nothing. */
const [schemeKey, heatKey, welcomeKey] = remembers.items.map((k) => k.key);
const arrive =
  `(function(){var d=document.documentElement,A=${JSON.stringify(remembers.answer.key)},P=${JSON.stringify(prefix)},` +
  `again=/[?&]welcome=again/.test(location.search);` +
  `function been(){try{var n=performance.getEntriesByType("navigation")[0];` +
  `if(n&&(n.type==="reload"||n.type==="back_forward"))return true;var g=window.navigation;` +
  `if(g&&g.entries){var e=g.entries(),c=g.currentEntry?g.currentEntry.index:e.length-1;` +
  `for(var i=0;i<c;i++)if(!/^\\/[a-z-]+-public(\\/|$)/.test(new URL(e[i].url).pathname))return true}}catch(x){}return false}` +
  `try{if(localStorage.getItem(A)==="no"||navigator.globalPrivacyControl===true){d.dataset.remember="no";` +
  `if(been()&&!again)d.dataset.arrived="";[localStorage,sessionStorage].forEach(function(S){for(var i=S.length-1;i>=0;i--){` +
  `var k=S.key(i);if(k&&k.indexOf(P)===0&&k!==A)S.removeItem(k)}})}else{` +
  `var s=localStorage.getItem(${JSON.stringify(schemeKey)}),h=localStorage.getItem(${JSON.stringify(heatKey)});` +
  `if(s==="asia"||s==="newyork")d.dataset.scheme=s;if(s==="newyork")d.style.colorScheme="light";` +
  `if(h==="low"||h==="medium"||h==="high")d.dataset.heat=h;` +
  `var w=localStorage.getItem(${JSON.stringify(welcomeKey)});` +
  `if((s||h)&&w===${JSON.stringify(welcomeRound)}&&!again)d.dataset.arrived=""}}catch(e){d.dataset.arrived=""}` +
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
  /* The name Erkan publishes under, with Erkan's mark as its logo. */
  brand: {
    "@type": "Brand",
    name: site.name,
    logo: `${site.url}${site.markPicture.png}`,
  },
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
            <Scroll words={site.scroll} />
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
