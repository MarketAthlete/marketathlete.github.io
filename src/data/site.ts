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
  person: "Erkan",
  organisation: "MarketAthlete",
  url: "https://marketathlete.github.io",
  language: "en",

  /* Erkan's own three words, from the banner of the channel. */
  tagline: "Precision. Patience. Execution.",

  /* The line search engines and link previews show. */
  description:
    "The house of Erkan, who publishes as Market Athlete: a futures trader who streams live, a trading coach, and someone who trains. Precision. Patience. Execution.",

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
   * Both were set on 2 December 2026, on Erkan's word, given through Christopher.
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
    remembers:
      "This device remembers two choices, the scheme and the heat, and nothing else. No cookies, no trackers, no forms.",
    source: { label: "How this house is built", href: "https://github.com/MarketAthlete/marketathlete.github.io" },
    changelog: { label: "What changed, and when", href: "https://marketathlete.github.io/changelog-astro-public/" },
    rights: "Erkan's words, pictures and mark are Erkan's.",
  },

  /* The two schemes, named for the two sessions on Erkan's own channel. */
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
    lost: "Lost?",
    read: "read",
    holding: "The house is being made ready.",
  },
};

export type Site = typeof site;
