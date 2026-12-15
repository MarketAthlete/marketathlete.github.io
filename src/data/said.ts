/*
 * Erkan's own lines. Each was typed by Erkan on one of Erkan's own pages, and
 * each carries the page it is on and the day it was published. All of them were
 * read on the day in `readOn`. Emoji and hashtags are left off (a title keeps its own); no word and no full stop is
 * changed or added. A line may be a part of a longer one, cut at its own words.
 *
 * To add a line: copy one, change the words, the place, the address and the date.
 * Only add what Erkan has published. Nothing from a message or a stream.
 */

export interface Said {
  /** The words, exactly as Erkan typed them. */
  text: string;
  /** The page, in a word or two: "X", "YouTube short", "Instagram reel". */
  where: string;
  /** The address of that page or post. */
  href: string;
  /** The day it was published, as YYYY-MM-DD. Left out when the page gives none. */
  when?: string;
}

/** The day every line below was read on its own page. */
export const readOn = "2026-12-02";

const youtube = "https://www.youtube.com/@marketathlete";
const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const x = (id: string) => `https://x.com/market_athlete/status/${id}`;
const reel = (id: string) => `https://www.instagram.com/market.athlete/reel/${id}/`;

export const said = {
  /* The channel's own description. */
  bridges: {
    text: "Market Athlete bridges financial markets and fitness, empowering success through discipline and growth.",
    where: "YouTube, about the channel",
    href: `${youtube}/about`,
  },
  likeFitness: {
    text: "Like fitness, trading demands focus and consistency to excel.",
    where: "YouTube, about the channel",
    href: `${youtube}/about`,
  },
  mindBodyPortfolio: {
    text: "Hustle smarter, stay resilient, and elevate your mind, body, and portfolio.",
    where: "YouTube, about the channel",
    href: `${youtube}/about`,
  },
  notAdvice: {
    text: "I'm not a financial adviser and I'm not giving out financial advice. This is for entertainment purposes only.",
    where: "YouTube, about the channel",
    href: `${youtube}/about`,
  },

  /* The three words. */
  threeWords: {
    text: "Precision. Patience. Execution.",
    where: "the banner of the channel, and the bio on X and on Instagram",
    href: "https://x.com/market_athlete",
  },

  /* Shorts. */
  masterYourself: {
    text: "Master yourself, not the markets.",
    where: "YouTube short",
    href: watch("QBmXrBMNVDA"),
    when: "2025-05-20",
  },
  stayPatient: {
    text: "Stay patient and let the market present your setup, that's where your money is.",
    where: "YouTube short",
    href: watch("mUaEXE0_zOI"),
    when: "2026-01-12",
  },
  knowThyself: {
    text: "True profitability is simple, systematic, and rooted in self awareness. Be unemotional. Know thyself",
    where: "YouTube short",
    href: watch("M0GznPi0tRs"),
    when: "2025-01-09",
  },
  sinkOrSwim: {
    text: "The market will test you over and over. Do you sink or do you swim?",
    where: "YouTube short",
    href: watch("dY8uHhYR1EU"),
    when: "2025-05-22",
  },
  loveTheProcess: {
    text: "It's not the destination that drives me, it's the drive itself. Love the process",
    where: "YouTube short",
    href: watch("9dIfPBVGWvU"),
    when: "2025-01-13",
  },
  theFireInside: {
    text: "Despite losses and setbacks in trading, always keep the fire inside to keep going and never give up",
    where: "YouTube short",
    href: watch("wg3cpFRPNMM"),
    when: "2025-01-30",
  },
  stagnantEnergy: {
    text: "Expend that stagnant energy after your trading session!",
    where: "YouTube short",
    href: watch("3JfwFkigEa8"),
    when: "2024-12-26",
  },
  kettlebell: {
    text: "Kneeling Kettlebell Chops for the core",
    where: "YouTube short",
    href: watch("8cynK28Bvuc"),
    when: "2025-07-06",
  },

  /* Streams and videos. */
  notJustTrading: {
    text: "This stream isn't just about trading—it's about education, community, and growth.",
    where: "YouTube, under the live streams",
    href: watch("GGeNWxoIOBQ"),
    when: "2026-08-18",
  },
  sameProcess: {
    text: "This wasn't the result of chasing trades or getting lucky. It came from sticking to my edge, managing risk, and executing the same process day after day.",
    where: "YouTube, under a video",
    href: watch("Mc7kZfpV-S0"),
    when: "2026-08-03",
  },
  cleanCharts: {
    text: "Simple and clean charts provide an opportunity to learn in a clear way.",
    where: "YouTube, under the 2022 streams",
    href: watch("fdxla-VXytw"),
    when: "2022-12-13",
  },

  /* X. */
  cooked: {
    text: "Absolutely cooked today on my @Tradeify accounts today. Conviction and staying solvent saved me today. All trades called out live in the discord and on stream 7 days a week!",
    where: "X",
    href: x("2108253516624167388"),
    when: "2026-10-08",
  },
  /* The end of the post above, with the two people it names. */
  namesBoth: {
    text: "All trades called out live in the discord and on stream 7 days a week! @iamzarb @TMadeAlex",
    where: "X",
    href: x("2108253516624167388"),
    when: "2026-10-08",
  },
  psychology: {
    text: "Most traders aren't fighting the market. They're fighting their relationship with money and survival. Until you fix that, your psychology will keep sabotaging your performance.",
    where: "X",
    href: x("2084470089626296596"),
    when: "2026-08-04",
  },
  withZarb: {
    text: "Chilling with my man @iamzarb",
    where: "X",
    href: x("2115553217442709547"),
    when: "2026-10-28",
  },
  vwapAndFvgs: {
    text: "July has been good so far! Trading VWAP and FVGs. Yes..you can blend them!",
    where: "X",
    href: x("2074878855580619221"),
    when: "2026-07-08",
  },
  nyOpen: {
    text: "using the VWAPS and FVG's as our guide here during NY open.",
    where: "X",
    href: x("2076710910128009545"),
    when: "2026-07-13",
  },
  julyPayouts: {
    text: "$8,000 in payouts across just 2 accounts for July: one personal account and one $150K funded account.",
    where: "X",
    href: x("2083270336628543860"),
    when: "2026-07-31",
  },
  septemberMonth: {
    text: "Been rinsing Topstep this month also +$1.5k on the personal. Overall like +$9k on the month, which is great!",
    where: "X",
    href: x("2103876000815906943"),
    when: "2026-09-26",
  },
  topstepTitle: {
    text: "$3,500 Topstep Payout 💰 My Biggest Withdrawal Yet",
    where: "YouTube, the title of a video",
    href: watch("Mc7kZfpV-S0"),
    when: "2026-08-03",
  },
  xBio: {
    text: "Streamer @ TraderMade",
    where: "X, the bio",
    href: "https://x.com/market_athlete",
  },

  /* Instagram. */
  believeInYou: {
    text: "I believe in you. Sometimes, one person believing in you is all it takes to change everything. If you're serious about your trading journey, I'm here to provide guidance, accountability, and the structure needed to help you grow. Forward action. Fierce accountability. Relentless consistency. Let's build together.",
    where: "Instagram reel",
    href: reel("DbRX-vPyRqb"),
    when: "2026-07-26",
  },
  limitations: {
    text: "Limitations are all in your mind.",
    where: "Instagram reel",
    href: reel("DfFtJTtMOex"),
    when: "2026-10-29",
  },
  nextLevel: {
    text: "Are you ready to unlock to the next level?",
    where: "Instagram reel",
    href: reel("De7BA8LMXXr"),
    when: "2026-10-25",
  },
  dol: {
    text: "As long as you identify your DOL and study the behavior of the session, you capture some nice moves",
    where: "Instagram reel",
    href: reel("DfVJ8Fyvp6P"),
    when: "2026-11-04",
  },
  /* The same post as `withZarb` above, cut a little later at its own words: Erkan on Prop Firm Match's live stream. */
  onPfm: {
    text: "Chilling with my man @iamzarb on @propfirmmatchTV",
    where: "X",
    href: x("2115553217442709547"),
    when: "2026-10-28",
  },
  instagramBio: {
    text: "Trading coach for the Liquidity Lab",
    where: "Instagram, the bio",
    href: "https://www.instagram.com/market.athlete/",
  },
} satisfies Record<string, Said>;
