/* The desk: the trading room. Erkan's own words and figures only, with a risk line beside them. */
import { said } from "./said";

export const desk = {
  lede: said.notJustTrading,
  intro: [
    "Erkan trades futures on the New York session and streams it live. The channel began in 2022 with forex, and 62 of its streams are there to watch.",
    "Erkan also hosts the Asia session with TraderMade, on TMade Alex's channel.",
  ],

  clock: {
    title: "The clock",
    lead: "One day of the futures market, on New York time. The hand is now.",
    now: "New York time",
    open: "open",
    closed: "closed",
    opensIn: "opens in",
    closesIn: "closes in",
    note: "Regular hours, Monday to Friday. Holidays are not shown. This is a clock, not a signal.",
    markets: [
      { id: "tokyo", name: "Tokyo", zone: "Asia/Tokyo", open: "09:00", close: "15:30" },
      { id: "london", name: "London", zone: "Europe/London", open: "08:00", close: "16:30" },
      { id: "newyork", name: "New York", zone: "America/New_York", open: "09:30", close: "16:00" },
    ],
    globex: "Index futures such as the Nasdaq trade nearly round the clock: from 6 pm Sunday to 5 pm Friday, New York time, with an hour's pause each day at 5 pm.",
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
    ],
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
