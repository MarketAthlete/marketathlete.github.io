/*
 * The house as it was: every version of the house, oldest first.
 *
 * Each earlier version stays as it was on its day and can still be opened, at
 * /earlier/<id>/ under the house's own address. The pantry shows this list as a
 * shelf of jars, with "You are here" on the version a visitor is standing in.
 *
 *   id     the version's short name. It is also its folder (/earlier/<id>/) and
 *          the branch that holds its built pages (stop/<id>). Never reuse one.
 *   name   what the jar is called.
 *   day    the day it went live, as words.
 *   line   one plain line: what a visitor would have noticed.
 *   entry  where the changelog tells that day's story.
 *   open   true: the version can be opened. false: it is put away. Its jar stays
 *          on the shelf with no link, and its pages are not served. Nothing is
 *          deleted: change the word back and it is served again.
 *   now    true on one version only: the house as it stands today.
 *
 * To take an earlier version off the site, change its `open` to false. That is
 * the whole change. How a new version is added: AGENTS.md, "The house as it was".
 */

const changelog = "https://marketathlete.github.io/changelog-astro-public/changelog/site";

export interface Version {
  id: string;
  name: string;
  day: string;
  line: string;
  entry?: string;
  open: boolean;
  now?: boolean;
}

export const earlier = {
  /* The shelf in the pantry. */
  title: "The house as it was",
  lede: "Every earlier version of the house stays on this shelf, just as it was on its day. Oldest first. Press a name to open the house as it was then.",
  /* The small words on a jar. */
  changed: "What changed",
  away: "Put away",
  awayNote: "This version is not shown now.",
  openLabel: "Open the house as it was:",
  changedLabel: "What changed:",

  versions: [
    {
      id: "as-it-opened",
      name: "As it opened",
      day: "3 December 2026",
      line: "The first day. The plan of the house, drawn in chalk, is the front door, and every room is behind it.",
      entry: `${changelog}/2026-12-03-the-house-opens/`,
      open: true,
    },
    {
      id: "the-plan-stands-up",
      name: "The plan stands up",
      day: "3 December 2026",
      line: "At the front door the chalk plan rises into a house, and scrolling walks through it, room by room.",
      entry: `${changelog}/2026-12-03-the-plan-stands-up/`,
      open: true,
    },
    {
      id: "a-desk-you-could-touch",
      name: "A desk you could touch",
      day: "7 December 2026",
      line: "The desk's page opens on the desk itself, built in code and lit, standing on the room's chalk plan.",
      entry: `${changelog}/2026-12-07-a-desk-you-could-touch/`,
      open: true,
    },
    {
      id: "shout-outs-both-marks-and-the-cookie",
      name: "Shout-outs, both marks and the cookie",
      day: "11 December 2026",
      line: "A room for the people Erkan works beside, Erkan's mark in both of its forms, and a cookie in the corner that shows what the house remembers.",
      entry: `${changelog}/2026-12-11-shout-outs-both-marks-and-the-cookie/`,
      open: true,
    },
    {
      id: "the-sign-on-the-wall-and-a-tidier-house",
      name: "The sign on the wall, and a tidier house",
      day: "12 December 2026",
      line: "Erkan's mark hangs lit on the wall behind the desk and at the middle of the day clock, the coach's corner has one place for each person Erkan works beside, and the bar has a quick way to the letterbox.",
      entry: `${changelog}/2026-12-12-the-sign-on-the-wall-and-a-tidier-house/`,
      open: true,
    },
    {
      id: "drafting-to-reality-and-a-clock-of-sessions",
      name: "Drafting to reality, and a clock of sessions",
      day: "12 December 2026",
      line: "On the desk's page the chalk drawing turns into the real desk as the page opens, and the clock wears a ring for each of the world's trading sessions, each from the exchange's own page.",
      entry: `${changelog}/2026-12-12-drafting-to-reality-and-a-clock-of-sessions/`,
      open: true,
    },
    {
      id: "the-foot-scrolls-both-ways",
      name: "The foot scrolls both ways",
      day: "12 December 2026",
      line: "The strip at the foot of the screen has a small button at each end, each shown while there is more of the strip that way.",
      entry: `${changelog}/2026-12-12-the-foot-scrolls-both-ways/`,
      open: true,
    },
    {
      id: "where-to-watch-and-found-by-search",
      name: "Where to watch, and found by search",
      day: "14 December 2026",
      line: "The desk's \"Where to watch\" names two more places to find Erkan, and search engines are given every public page of the home.",
      entry: `${changelog}/2026-12-14-where-to-watch-and-found-by-search/`,
      open: true,
    },
    {
      id: "support-has-a-page",
      name: "Support has a page",
      day: "24 December 2026",
      line: "The Support window's list can be read as a page of its own, and Support stands in the foot of every page.",
      entry: `${changelog}/2026-12-24-support-has-a-page-too/`,
      open: true,
      now: true,
    },
  ] as Version[],

  /*
   * The preview: the next version, while it is being made ready. It is shown
   * last on the shelf, and only when there is one. The build is told by
   * NEXT_PUBLIC_PREVIEW (scripts/build-preview.sh sets it when the branch
   * named `preview` holds something `main` does not).
   */
  preview: {
    there: process.env.NEXT_PUBLIC_PREVIEW === "1",
    label: "Coming",
    name: "The preview",
    line: "What is being made ready for the house. It is not live yet, and it may change.",
    href: "/preview/",
  },
};

/** The earlier versions that are served: open, and not the one a visitor is standing in. */
export const served = (): Version[] => earlier.versions.filter((v) => v.open && !v.now);
