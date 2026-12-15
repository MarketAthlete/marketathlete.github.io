/*
 * What this house remembers: the one list of everything kept on a visitor's device at this address, by its
 * real name in the browser's storage, with what each is for. The cookie in the corner of every page opens a
 * card that shows this list, and the card's one button clears it. How the whole thing works, for anyone who
 * wants the same on another site: docs/THE-COOKIE.md.
 *
 * THE TWO RULES
 *   1. The list is the truth. Anything the house keeps on a device is in `items`, under its real name. Before
 *      the house keeps anything new, it is added here first. (Every name starts with `prefix`, so a name that
 *      someone forgot to list is still cleared.)
 *   2. "No" means nothing. When a visitor asks the house not to remember, or the browser sends the Global
 *      Privacy Control signal, everything on the list is cleared and nothing is kept again. The only thing
 *      kept is the answer itself (`answer.key`), and with the browser's signal not even that.
 */

export interface Kept {
  /** The real name of the item in the browser's storage. */
  key: string;
  /** What it is, in a word or two. */
  name: string;
  /** What it is for, in plain words. */
  text: string;
  /** true: the card shows the word that is kept. false: it only says whether something is kept. */
  shown: boolean;
}

/** Every name the house keeps starts with this. */
export const prefix = "marketathlete-";

/* The board by the door's round (Christopher, Dec 14, 2026: everyone meets each welcome "once more"). A visitor
   who was shown the board in an earlier round, or before rounds were kept, is shown it once more; raise it to show
   the board to everyone once more again. */
export const welcomeRound = "2";

export const remembers = {
  /* The cookie itself: what a screen reader calls the button, and what the pointer shows over it. */
  label: "What this house remembers",

  title: "What this house remembers",
  lead: "Everything the house keeps is kept on this device, in this browser's own storage, under the names below. There is nothing else.",

  /* The house's own two choices, and that the board by the door has been seen. */
  items: <Kept[]>[
    {
      key: "marketathlete-scheme",
      name: "The scheme",
      text: "The light you chose, Asia or New York, so the next page arrives in the same light.",
      shown: true,
    },
    {
      key: "marketathlete-heat",
      name: "The heat",
      text: "The heat you chose, Low, Medium or High, so the next page arrives at the same heat.",
      shown: true,
    },
    {
      key: "marketathlete-welcome",
      name: "The board by the door",
      text: "That you have been shown the board by the door, as the number of its round. When the way it is remembered changes, the round goes up and everyone is shown the board once more.",
      shown: true,
    },
  ],

  /* The one answer. While it is kept, nothing else is. */
  answer: <Kept>{
    key: "marketathlete-remember",
    name: "Your answer",
    text: "Kept only if you ask the house not to remember: the one word “no”. While it is there, the house keeps nothing else.",
    shown: true,
  },

  /*
   * The record of changes is a separate set of pages served at this same address (/changelog-astro-public/), so
   * what it keeps sits in the same storage. It is listed here so the list is whole, and the button clears it too.
   */
  beside: {
    title: "Kept by the record of changes",
    lead: "“What changed, and when” is a separate set of pages at this same address, so what it keeps sits in the same storage.",
    items: <Kept[]>[
      {
        key: "marketathlete-astrolog",
        name: "How those pages look",
        text: "The light, how much moves, and the size of the words you chose there.",
        shown: false,
      },
      {
        key: "marketathlete-astrolog:visits",
        name: "Your last visit there",
        text: "When those pages were last opened on this device, so they can show what is new since.",
        shown: false,
      },
    ],
    /*
     * True today: those pages come from a kit shared by other homes, and the kit does not read the answer. Their
     * own settings clear what the kit kept at the start of each new visit there, and the house clears it too.
     */
    caveat: "Those pages keep these two while you visit them. Once you have asked the house not to remember, they are cleared the next time you come to this address.",
  },

  now: "On this device now:",
  nothing: "nothing",
  kept: "something is kept",

  /* What is fetched from elsewhere (the pattern's 1.1 row, Christopher's word of Dec 12): nothing, here. */
  fetched: "What is fetched from elsewhere",
  fetchedNone: "Nothing.",

  /* The way back to the board by the door, from the card (Christopher's word of Dec 12: "without having to go incognito"). */
  welcomeLead: "The board by the door, where you chose the light and the heat, opens again from here, and from Welcome on the sill at the foot of every page.",
  welcome: "Welcome",

  sent: "Nothing is sent anywhere. The house makes no outside request: every file a page needs comes from this address. There are no trackers and no forms, and no cookies are set. The cookie in the corner is a drawing.",

  /* The one button, and what it says once it has been pressed. */
  ask: "Ask this house not to remember",
  asked: "Done. The house has cleared everything above, and from now on it keeps only your answer. Every visit starts in the house's own light and heat.",
  /* What the card says when it is opened again after that. */
  standing: "The house has been asked not to remember. It keeps only your answer.",
  undo: "Let this house remember again",
  undone: "The house remembers again: the scheme and the heat as they stand now.",

  /* A browser's Global Privacy Control signal counts as the same answer. */
  signal: "This browser sends the Global Privacy Control signal. The house takes that as the same answer: it has cleared everything above and keeps nothing, not even the answer. Every visit starts in the house's own light and heat.",

  /* A browser that will not let a site keep anything. */
  blocked: "This browser does not let the house keep anything, so nothing is kept.",
};
