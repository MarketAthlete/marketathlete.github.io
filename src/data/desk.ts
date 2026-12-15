/* The desk: the trading room. Erkan's own words and figures only, with a risk line beside them. */
import type { Session } from "@/util/markets";
import { said, type Said } from "./said";

/**
 * A line in "Where to watch" that is here by the word of the friend who looks after this house, not yet on a page
 * of Erkan's own. It is shown while `shown` is true. One word from Erkan takes it out: change `shown` to false.
 */
export interface Decision {
  decidedBy: string;
  decidedOn: string;
  erkansOwnWord: boolean;
  shown: boolean;
}

/** One line from another's own page (a channel, a site), word for word, with the page and the day it was read. */
export interface PageLine {
  text: string;
  where: string;
  href: string;
  /** The day it was published there, as YYYY-MM-DD, when the page gives one. */
  when?: string;
  /** The day it was read there, as YYYY-MM-DD. */
  readOn: string;
}

/** One way to watch Erkan, or to find Erkan. */
export interface WatchWay {
  name: string;
  text: string;
  link: { label: string; href: string };
  also?: { label: string; href: string };
  said?: Said;
  /** A line from that place's own page. */
  page?: PageLine;
  /** Erkan's own lines that say so, shown under it. */
  lines?: Said[];
  /** Set where the entry is here by the friend's word rather than a public page. */
  decided?: Decision;
}

/** A session on the clock, with where its hours come from. */
export interface ClockSession extends Session {
  /** One plain line about it. */
  what: string;
  /** Its zone, in words. */
  zoneName: string;
  /** Its hours, in plain words, on its own clock. */
  hours: string;
  /** The exchange's own page, word for word (a table's cells are joined with commas or semicolons). */
  says: string;
  page: { label: string; href: string };
  /** A line of small print under it in the key and the table, where its hours need one. */
  note?: string;
}

export const desk = {
  lede: said.notJustTrading,
  intro: [
    "Erkan trades futures on the New York session and streams it live. The channel began in 2022 with forex, and 62 of its streams are there to watch.",
    "Erkan also hosts the Asia session with TraderMade, on TMade Alex's channel.",
  ],

  /*
   * The desk up close: how this room opens where a device can show it in 3D. Each stop is a place the view rests at,
   * with one line and a door further down this room. Elsewhere the same desk is a drawing in chalk, with the stops'
   * names written on it.
   */
  scene: {
    title: "The desk, up close",
    hint: "Scroll to come up to the desk.",
    note: "A desk drawn for this house, in code. It is not a picture of Erkan's own desk, and its screens show no market. The sign on its wall is Erkan's own mark.",
    stops: [
      {
        id: "screens",
        name: "Three screens",
        line: "Two charts and a ladder, drawn in chalk. A drawing: not market data, and not a real day.",
        link: { label: "The words Erkan trades by", href: "#words" },
      },
      {
        id: "live",
        name: "On air",
        line: "A microphone, a camera, and the small light that says live. Erkan trades futures on the New York session and streams it live.",
        link: { label: "Where to watch", href: "#watch" },
      },
      {
        id: "clock",
        name: "The clock",
        line: "New York time, now. The clock further down this room shows the whole trading day.",
        link: { label: "The clock of the trading day", href: "#clock" },
      },
      {
        id: "above",
        name: "From above",
        line: "Seen from straight above, the desk is the plan again, with the room drawn round it in chalk.",
        link: { label: "Open the plan", href: "/#house", plan: true },
      },
    ],
  },

  /*
   * The clock of sessions: one day on New York time, with the hours the exchanges keep drawn round it as rings.
   *
   * EVERY HOUR HERE IS FROM THE EXCHANGE'S OWN PAGE, read on the day in `sources.readOn`, and `says` keeps that
   * page's own words. Each session is worked out in the exchange's own time zone (`zone`), so its band moves
   * with that place's change of clocks all year. The rings are drawn in this order, from the outside in.
   *
   *   starts   the days its first stretch begins on, in its own zone: 0 is Sunday, 1 Monday ... 6 Saturday
   *   parts    its stretches on its own clock; a stretch that ends before it starts runs past midnight
   *   group    which colour it is drawn in: globex, asia, europe, newyork
   *
   * New York's morning and afternoon are split at midday by the clock. The exchange's own times are the open
   * (9:30), the start of the closing imbalance period (3:50 p.m.) and the closing auction (4:00 p.m.).
   * Holidays and days that close early are not known here. These are opening hours, and nothing more.
   */
  clock: {
    title: "The clock",
    lead: "One day on New York time, with the hours the world's exchanges keep drawn round it as rings, from the outside in. The hand is now.",
    now: "New York time",
    open: "open",
    closed: "closed",
    opensIn: "opens in",
    closesIn: "closes in",
    keyTitle: "The rings, from the outside in",
    onNewYork: "on New York time",
    note: "Regular hours, as each exchange gives them. Holidays and days that close early are not shown. This is a clock, not a signal: it tells when the doors are open, and nothing about what to do.",
    sessions: [
      {
        id: "globex",
        name: "CME Globex",
        what: "Index futures, such as the E-mini Nasdaq-100. Nearly round the clock, with a pause each day.",
        group: "globex",
        zone: "America/Chicago",
        zoneName: "Chicago time (CT)",
        starts: [0, 1, 2, 3, 4],
        parts: [{ from: "17:00", to: "16:00" }],
        hours: "Sunday 5:00 p.m. to Friday 4:00 p.m., with a pause each day from 4:00 to 5:00 p.m.",
        says: "Sunday 6:00 p.m. - Friday - 5:00 p.m. ET (5:00 p.m. - 4:00 p.m. CT) with a daily maintenance period from 5:00 p.m. - 6:00 p.m. ET (4:00 p.m. - 5:00 p.m. CT)",
        page: { label: "CME Group, E-mini Nasdaq-100 futures, contract specs", href: "https://www.cmegroup.com/markets/equities/nasdaq/e-mini-nasdaq-100.contractSpecs.html" },
      },
      {
        id: "sydney",
        name: "Sydney",
        what: "The ASX.",
        group: "asia",
        zone: "Australia/Sydney",
        zoneName: "Sydney time",
        starts: [1, 2, 3, 4, 5],
        parts: [{ from: "09:59:45", to: "16:00" }],
        hours: "Monday to Friday, 9:59:45 a.m. to 4:00 p.m.",
        says: "Sydney times: 09:59:45* - 16:00:00, Open/Normal Trading. *Random 15 secs. The earliest transition from OPSA to continuous trading (Open) will occur at 09:59:45.",
        note: "ASX's own page opens normal trading at 9:59:45 a.m. Sydney time, after its opening auction at 9:59, give or take a random 15 seconds: so the ring starts a quarter of a minute before the hour, on purpose.",
        page: { label: "ASX, cash market trading hours", href: "https://www.asx.com.au/markets/market-resources/trading-hours-calendar/cash-market-trading-hours" },
      },
      {
        id: "tokyo",
        name: "Tokyo",
        what: "The Tokyo Stock Exchange, with a break at lunch.",
        group: "asia",
        zone: "Asia/Tokyo",
        zoneName: "Tokyo time",
        starts: [1, 2, 3, 4, 5],
        parts: [
          { from: "09:00", to: "11:30", name: "Morning session" },
          { from: "12:30", to: "15:30", name: "Afternoon session" },
        ],
        hours: "Monday to Friday, 9:00 to 11:30 a.m. and 12:30 to 3:30 p.m.",
        says: "Morning session is from 9:00 am to 11:30 am, while afternoon session is from 12:30 pm to 3:30 pm.",
        page: { label: "Japan Exchange Group, trading hours", href: "https://www.jpx.co.jp/english/equities/trading/domestic/01.html" },
      },
      {
        id: "hongkong",
        name: "Hong Kong",
        what: "HKEX, with a break at lunch.",
        group: "asia",
        zone: "Asia/Hong_Kong",
        zoneName: "Hong Kong time",
        starts: [1, 2, 3, 4, 5],
        parts: [
          { from: "09:30", to: "12:00", name: "Morning session" },
          { from: "13:00", to: "16:00", name: "Afternoon session" },
        ],
        hours: "Monday to Friday, 9:30 a.m. to noon and 1:00 to 4:00 p.m.",
        says: "Full Day Trading. Continuous Trading Session: Morning Session, 9:30 a.m. - 12:00 noon; Afternoon Session, 1:00 p.m. - 4:00 p.m.",
        page: { label: "HKEX, trading hours of the securities market", href: "https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market?sc_lang=en" },
      },
      {
        id: "frankfurt",
        name: "Frankfurt",
        what: "Xetra, Deutsche Börse.",
        group: "europe",
        zone: "Europe/Berlin",
        zoneName: "Frankfurt time (CET)",
        starts: [1, 2, 3, 4, 5],
        parts: [{ from: "09:00", to: "17:30" }],
        hours: "Monday to Friday, 9:00 to 17:30.",
        says: "Trading on Xetra takes place from Mondays to Fridays from 9 until 17:30 CET.",
        page: { label: "Deutsche Börse, trading calendar and trading hours", href: "https://www.cashmarket.deutsche-boerse.com/cash-en/trading/trading-calendar-and-trading-hours" },
      },
      {
        id: "london",
        name: "London",
        what: "The London Stock Exchange, with a two-minute auction at noon.",
        group: "europe",
        zone: "Europe/London",
        zoneName: "London time",
        starts: [1, 2, 3, 4, 5],
        parts: [
          { from: "08:00", to: "12:00", name: "Regular trading" },
          { from: "12:02", to: "16:30", name: "Regular trading" },
        ],
        hours: "Monday to Friday, 08:00 to 16:30, with an auction from 12:00 to 12:02.",
        says: "Market Hours (London Time): 07:50 Opening auction, 08:00 Regular trading, 12:00 Intra-day auction, 12:02 Regular trading, 16:30 Closing auction. The IOB hours align with that of SETS main market securities",
        page: { label: "London Stock Exchange, International Order Book introduction sheet (PDF)", href: "https://www.londonstockexchange.com/content/dam/lse/en_us/documents/order-book/lse-international-order-book-introduction-sheet.pdf" },
      },
      {
        id: "newyork",
        name: "New York",
        what: "The NYSE: the morning, the afternoon, and the close.",
        group: "newyork",
        zone: "America/New_York",
        zoneName: "New York time (ET)",
        starts: [1, 2, 3, 4, 5],
        parts: [
          { from: "09:30", to: "12:00", name: "Morning" },
          { from: "12:00", to: "15:50", name: "Afternoon" },
          { from: "15:50", to: "16:00", name: "The close" },
        ],
        hours: "Monday to Friday, 9:30 a.m. to 4:00 p.m. The close: from 3:50 p.m., when the closing imbalance period begins, to the closing auction at 4:00 p.m.",
        says: "Core Trading Session: 9:30 a.m. to 4:00 p.m. ET; 3:50 p.m. to 4:00 p.m. ET - Closing Imbalance Period; 4:00 p.m. ET - Closing Auction",
        page: { label: "NYSE, holidays and trading hours", href: "https://www.nyse.com/trade/hours-calendars" },
      },
    ] satisfies ClockSession[],
    sources: {
      title: "Where each hour comes from",
      lead: "Each ring is drawn from the exchange's own page, in its own time zone, so it moves with that place's clocks all year.",
      readOn: "2026-12-12",
      head: { session: "Session", hours: "Its hours, on its own clock", page: "The exchange's own page, in its own words" },
      split: "New York's morning and afternoon are split at midday, by the clock.",
    },
  },

  watch: {
    title: "Where to watch",
    ways: [
      {
        name: "Erkan's own channel",
        text: "Live trading on the New York session, and the past streams on the channel.",
        link: { label: "Market Athlete on YouTube", href: "https://www.youtube.com/@marketathlete/streams" },
      },
      {
        name: "TraderMade, the Asia session",
        text: "Erkan hosts the Asia session with TraderMade, TMade Alex's community. Erkan's bio on X reads \"Streamer @ TraderMade\".",
        link: { label: "The live streams, on TMade Alex's channel", href: "https://www.youtube.com/@TMadeAlex/streams" },
        also: { label: "TMade Alex's own site", href: "https://tmadealex.github.io/" },
        said: said.xBio,
      },
      /*
       * Prop Firm Match TV.
       *
       * That Erkan HOSTS there is here by the word of the friend who looks after this house, given on 14 December
       * 2026 ("Erkan is now streaming on PFM! ... as a host instead of a guest now"). It is NOT yet on a public page:
       * read that day, Prop Firm Match's own channel says it is back live and names no host, and Erkan's own pages
       * do not say it. Erkan's own line below is from October, on Prop Firm Match's stream. One word from Erkan
       * takes the whole entry out: change `shown: true` to `shown: false` and save. If Erkan says it stays, change
       * `erkansOwnWord` to true and write the day beside it.
       */
      {
        name: "Prop Firm Match TV",
        text: "Erkan hosts on Prop Firm Match TV, the live streams on Prop Firm Match's own channel.",
        link: { label: "The live streams, on Prop Firm Match's channel", href: "https://www.youtube.com/@propfirmmatch/streams" },
        page: {
          text: "We've missed you here at PFM TV!",
          where: "Prop Firm Match on YouTube",
          href: "https://www.youtube.com/watch?v=r3a9q6ZE2-c",
          when: "2026-12-14",
          readOn: "2026-12-14",
        },
        lines: [said.onPfm],
        decided: { decidedBy: "the friend who looks after this house", decidedOn: "2026-12-14", erkansOwnWord: false, shown: true },
      },
      /*
       * The Liquidity Lab.
       *
       * Erkan's own bio says "Trading coach for the Liquidity Lab", and Zarb's own page (read 14 December 2026) says
       * the Lab has "Private premium Discord channels". That Erkan can be found on the Lab's coaching calls, in
       * Zarb's private Discord, is here by the decision of the friend who looks after this house, made on
       * 14 December 2026: no public page says it. Nothing from inside any Discord is written here, ever: no detail
       * of what happens there, no schedule, no price. How to join is on Zarb's own page. One word from Erkan takes
       * the whole entry out: change `shown: true` to `shown: false` and save. If Erkan says it stays, change
       * `erkansOwnWord` to true and write the day beside it.
       */
      {
        name: "The Liquidity Lab, with Zarb",
        text: "Erkan can also be found on the Liquidity Lab's coaching calls, in Zarb's private Discord.",
        link: { label: "How to join, on Zarb's own page", href: "https://iamzarb.com/" },
        page: {
          text: "Private premium Discord channels",
          where: "Zarb's own page",
          href: "https://iamzarb.com/",
          readOn: "2026-12-14",
        },
        lines: [said.instagramBio],
        decided: { decidedBy: "the friend who looks after this house", decidedOn: "2026-12-14", erkansOwnWord: false, shown: true },
      },
    ] as WatchWay[],
    sevenDays: said.cooked,
  },

  record: {
    title: "The record",
    lead: "What the channel itself shows, counted from its own pages.",
    streams: "live streams",
    shorts: "shorts",
    videos: "videos",
    first: "First stream",
    latest: "Latest stream listed",
    byYear: "Uploads by year",
  },

  tape: {
    title: "The tape",
    lead: "Every live stream on the channel, newest first. Each opens on YouTube.",
    more: "Show the rest",
  },

  words: {
    title: "The words Erkan trades by",
    lead: "Named here, with where Erkan used each. How any of it works is Erkan's to teach, and is not written up in this house.",
    list: [
      { word: "VWAP and FVGs", said: said.vwapAndFvgs },
      { word: "DOL, and the behaviour of the session", said: said.dol },
      { word: "The New York open", said: said.nyOpen },
      { word: "The same process, day after day", said: said.sameProcess },
      { word: "Clean charts", said: said.cleanCharts },
    ],
  },

  figures: {
    title: "Figures Erkan has published",
    lead: "Erkan's own words, exactly, each with its date. Nothing is added up, rounded or promised.",
    list: [said.topstepTitle, said.julyPayouts, said.septemberMonth],
    own: said.notAdvice,
  },

  chart: {
    title: "A chart in chalk",
    caption: "A drawing. Not market data, and not a real day.",
  },
};
