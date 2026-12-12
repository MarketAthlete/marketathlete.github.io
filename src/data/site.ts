/*
 * Every word and every setting of this house lives in this folder (src/data).
 * To change what the house says, change the text between the quote marks and
 * save. Nothing else needs touching.
 *
 *   site.ts      the name, the gift line, the colours, the switches, the small words
 *   said.ts      Erkan's own lines, each with where it was said and when
 *   rooms.ts     the rooms: their names, their addresses, and which are kept
 *   home.ts, training.ts, desk.ts, film.ts, coaching.ts, table.ts, story.ts,
 *   contact.ts, support.ts, pantry.ts    one file for each room
 *   shoutouts.ts the people Erkan works beside, each by that person's own page
 *   remembers.ts everything the house keeps on a visitor's device, and the cookie's words
 *   uploads.ts   the list of uploads on YouTube (written by a script)
 *
 * The rule of this house: Erkan by name, never a pronoun, and only what Erkan
 * has published. A room with nothing in it yet says so. It never makes anything up.
 */

export interface Tone {
  /** The four shades of this home's colour family, vermilion. */
  primary: string;
  deep: string;
  mid: string;
  tint: string;
  /** The two lighter shades used on the night scheme. */
  onDark: string;
  onDarkSoft: string;
}

export const site = {
  /* The name Erkan publishes under, and the name the house uses for the person. */
  name: "Market Athlete",
  /* The mark beside the name, as Erkan's own channel banner shows it. */
  mark: "\u2122",
  /*
   * Erkan's mark, the picture: a cyan ring holding rising bars, with a tick that is also an arrow. It is
   * Erkan's channel picture, restored sharp, in two forms, each whole and in Erkan's own colours:
   *   clear  the mark with a clear ground. Every small mark in the house is this one (the bar, the board by the
   *          door, the foot, the clock, the tab icon). By night it keeps its light.
   *   src    the mark on its own black square. By night the sign in the story is lit on it. (The sign on the
   *          wall behind the desk is the clear mark, lit, since the wall is its ground.)
   * It never moves.
   */
  markPicture: {
    src: "/assets/erkan/mark.svg",
    clear: "/assets/erkan/mark-clear.svg",
    png: "/assets/erkan/mark-1024.png",
    alt: "Erkan's mark: a cyan ring holding rising bars, two red and one cyan, with a tick that is also an arrow.",
  },
  person: "Erkan",
  organisation: "MarketAthlete",
  url: "https://marketathlete.github.io",
  language: "en",

  /* Erkan's own three words, from the banner of the channel. */
  tagline: "Precision. Patience. Execution.",

  /* The line search engines and link previews show. */
  description:
    "The house of Erkan, who publishes as Market Athlete: a futures trader who streams live, a trading coach, and someone who trains. Precision. Patience. Execution.",

  /* The share card: the picture a link to the house, or to any room of it, shows when it is shared. */
  share: {
    src: "/assets/share/house.png",
    width: 1200,
    height: 630,
    alt: "The plan of a house, drawn in chalk on iron.",
  },

  /* The colour family. The flame in this house is mixed from these six values. */
  tone: {
    primary: "#d63c1a",
    deep: "#4f170b",
    mid: "#a32e14",
    tint: "#feece7",
    onDark: "#ff7752",
    onDarkSoft: "#ffb399",
  } satisfies Tone,

  /*
   * The house is open and may be found by search.
   * Both were set on 2 December 2026, on Erkan's word.
   * ready: false would show one quiet holding line at every address.
   * indexable: false would ask search engines not to list the house.
   */
  ready: true,
  indexable: true,

  /*
   * A way to send money, if Erkan ever wants one here. Only Erkan supplies it.
   * While supportHandle is empty, the Support window shows no row for money at all.
   */
  supportHandle: "",
  supportHandleLabel: "",
  supportNote: "",

  /* The gift line, at the foot of every page. */
  gift: "This house was set up, and is looked after, as a gift by a friend in Erkan's community. Erkan decides what stays.",

  /* The plain risk line that stays beside anything about trading. */
  risk: "Trading futures carries a real risk of loss. Nothing in this house is financial advice, and a past result promises nothing about the next one.",

  footer: {
    /* What the device is asked to keep. The whole list, and the button that clears it: src/data/remembers.ts. */
    remembers:
      "The house asks this device to remember two choices, the scheme and the heat, and nothing else. Ask it not to, and it keeps only that answer. No cookies are set, and there are no trackers and no forms: the cookie in the corner is a drawing, and it shows everything that is kept.",
    source: { label: "How this house is built", href: "https://github.com/MarketAthlete/marketathlete.github.io" },
    changelog: { label: "What changed, and when", href: "https://marketathlete.github.io/changelog-astro-public/" },
    /* The shelf in the pantry that holds every earlier version of the house (src/data/earlier.ts). */
    earlier: { label: "The house as it was", href: "/pantry/#as-it-was" },
    rights: "Market Athlete\u2122 and Erkan's words, pictures and mark are Erkan's.",
  },

  /*
   * The board by the door: what a first visit is shown, once. It opens again
   * from "Welcome" in the strip at the foot of the screen, or with
   * ?welcome=again on any address. It keeps nothing of its own: closing it
   * keeps the scheme and the heat, and that is how the house knows a visitor
   * has been in before.
   */
  welcome: {
    label: "Welcome",
    title: "Come in.",
    sub: "Choose how you arrive. Both can be changed at any time, from the bar at the top.",
    schemeTitle: "The light",
    arrive: {
      asia: "Night: chalk on iron. The session Erkan hosts with TraderMade.",
      newyork: "Morning: graphite on steel. The session on Erkan's own channel.",
    },
    heatTitle: "The heat",
    doorsTitle: "Which door first?",
    doors: [
      { name: "The table", line: "Where Erkan hosts.", href: "/table/" },
      { name: "The desk", line: "Live sessions, and the clock of the trading day.", href: "/desk/" },
      { name: "The training floor", line: "Markets and fitness, and a drill to try.", href: "/training/" },
    ],
    enter: "Come in",
    small: "The house asks this device to remember these two choices, and nothing else.",
    smallForgets: "The house has been asked not to remember, so these two choices last for this visit.",
  },

  /*
   * The sill: a thin strip that stays at the foot of the screen, for what should never be far away. In order:
   * the cookie, the time of day, Welcome, the pantry ("Lost?"), What changed, Map, "Not financial advice", Source.
   */
  sill: {
    label: "Always near",
    /*
     * The time of day, in the house's voice: the part of the day in New York, the time there, and which
     * exchanges are open on their regular hours (the same clock as in the desk's room; it knows no holidays).
     * {a}, {b} and {c} are the names of the exchanges that are open.
     */
    time: {
      label: "The clock of the trading day, in the desk's room.",
      parts: { night: "Night", morning: "Morning", afternoon: "Afternoon", evening: "Evening" },
      place: "in New York",
      one: "{a} is open.",
      two: "{a} and {b} are open.",
      three: "{a}, {b} and {c} are open.",
      none: "The exchanges are closed.",
      href: "/desk/#clock",
    },
    changelog: { label: "What changed", href: "https://marketathlete.github.io/changelog-astro-public/" },
    map: { label: "Map", href: "https://marketathlete.github.io/changelog-astro-public/map/" },
    /* Opens the risk line, with Erkan's own words on it. */
    advice: { label: "Not financial advice", title: "Not financial advice" },
    source: { label: "Source", wide: " on GitHub", href: "https://github.com/MarketAthlete/marketathlete.github.io" },
    /* The small button at the strip's end, when the strip is wider than the screen. */
    more: "More in this strip",
  },

  /*
   * The two menus in the bar. Each opens as a window.
   *   Explore  the two rooms that are easy to miss. They are named by their ids in rooms.ts.
   *   GitHub   where the home is kept, and what was done to it. "Preview" is shown only when a preview of the
   *            next version of the house has been published beside it (the build knows: src/data/earlier.ts).
   */
  menus: {
    explore: {
      label: "Explore",
      title: "Explore",
      lead: "Two rooms that are easy to miss.",
      rooms: ["shoutouts", "pantry"],
    },
    github: {
      label: "GitHub",
      title: "On GitHub",
      lead: "Where Erkan's home is kept, and the record of what was done to it.",
      items: [
        { name: "Erkan's home on GitHub", line: "The MarketAthlete organisation: every shelf of the home.", href: "https://github.com/MarketAthlete" },
        { name: "The source of this house", line: "Every file the house is built from.", href: "https://github.com/MarketAthlete/marketathlete.github.io" },
        { name: "What changed, and when", line: "Everything done to the house, in plain words, newest first.", href: "https://marketathlete.github.io/changelog-astro-public/" },
        { name: "The map", line: "Every place in the home, with a picture of each.", href: "https://marketathlete.github.io/changelog-astro-public/map/" },
      ],
      preview: { name: "Preview", line: "What is being made ready for the house. It is not live yet, and it may change.", href: "/preview/" },
    },
  },

  /* The marks of the page's own scroll: the word at the foot of the first screen, and the round button. */
  scroll: {
    cue: "Scroll",
    top: "Back to the top",
  },

  /* The two schemes, named for two sessions of the trading day: the two Erkan hosts. */
  schemes: {
    label: "Scheme",
    asia: { name: "Asia", note: "night: chalk on iron" },
    newyork: { name: "New York", note: "morning: graphite on steel" },
  },

  /* The heat dial. */
  heat: {
    label: "Heat",
    low: { name: "Low", note: "the pilot light alone, and still" },
    medium: { name: "Medium", note: "the house as it arrives" },
    high: { name: "High", note: "embers, and chalk dust under the pointer" },
  },

  /*
   * The card on the way out: it opens when a door in Shout-outs (the room, or its small list on the desk) leads
   * out of the house. "Go" is the link itself; "Stay" closes the card.
   */
  leave: {
    title: "Leaving the house",
    line: "This door leads out of the house, to",
    note: "The house sends nothing with you and keeps nothing about where you go.",
    go: "Go",
    stay: "Stay",
  },

  /* The small words on buttons and for screen readers. */
  ui: {
    skip: "Skip to the room",
    rooms: "Rooms",
    roomsTitle: "The rooms of the house",
    support: "Support",
    risk: "About risk",
    close: "Close",
    youAreHere: "You are here",
    kept: "Kept for Erkan",
    planTitle: "The plan of the house",
    planHelp: "Each room is a door. Press one to go in.",
    /* The walk on the first screen, and the plan that opens from every room. */
    walkTitle: "The way through the house",
    walkHint: "Scroll to walk through the house, room by room.",
    goIn: "Go in",
    openPlan: "Open the plan",
    /* The record in the story, when it is a hallway. */
    hallHint: "Scroll to walk along the record, to the door kept for Erkan.",
    lost: "Lost?",
    /* After the name in the bar, for a screen reader: "You are in" and then the room. */
    youAreIn: "You are in",
    /* At the foot of a card that scrolls: before it has been scrolled, and the round button once it has. */
    moreBelow: "More below",
    toTopOfCard: "Back to the top of this card",
    read: "read",
    holding: "The house is being made ready.",
  },
};

export type Site = typeof site;
