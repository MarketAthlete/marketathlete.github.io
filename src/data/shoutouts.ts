/*
 * Shout-outs: a room kept for Erkan, to use as Erkan likes. ("Shout-outs" is a plain word for the room. It is not
 * a quotation.) It is the hall off the table, with frames on its wall that hang empty until Erkan names someone.
 *
 * The two people Erkan works beside, Zarb and TMade Alex, are in the coach's corner (coaching.ts), each in one
 * place. This room points there.
 *
 * WHEN ERKAN NAMES SOMEONE FOR THIS WALL: add an entry to `people` below, in the shape of the ones in
 * coaching.ts, and save. The room shows it, and nothing else needs touching. Take `kept: true` off the room in
 * rooms.ts when Erkan says the room is furnished.
 *
 * A person is here by a few things, and nothing else: one line from a page that person runs, word for word, with
 * the page and the day it was read; one or two plain lines saying how Erkan's own pages join the two of them; the
 * lines of Erkan's that say so (from said.ts); and links to pages that person runs. None of their figures is
 * repeated, and their work is theirs to tell.
 */
import type { Said } from "./said";

/** Where a thing was read: the page, its address, and the day. */
export interface ReadOn {
  /** The page, in a word or two. */
  where: string;
  /** The address of that page. */
  href: string;
  /** The day it was read there, as YYYY-MM-DD. */
  readOn: string;
}

export interface OwnLine extends ReadOn {
  /** The words, exactly as they stand on that person's own page. A line may be cut at its own words. */
  text: string;
}

/** A small still of a person's own page, as a preview. It is that person's page, and it is linked to it. */
export interface PageStill extends ReadOn {
  /** This site's own copy of the still (it is listed in PROVENANCE.md). */
  src: string;
  width: number;
  height: number;
  /** What the picture shows, for someone who cannot see it. */
  alt: string;
  /** The line under the picture. */
  caption: string;
}

export interface PageLink {
  label: string;
  href: string;
  /** Where the house read this address, when it is not plain from the address itself. */
  from?: ReadOn;
  /** Who gave the house this address, and when, where it was not read on a page of that person's own. */
  given?: { by: string; on: string };
}

export interface Friend {
  id: string;
  /** The name that person publishes under. */
  name: string;
  /** What that person runs, in a word or two. */
  what: string;
  /** One or two plain lines: how Erkan's own pages join the two of them. */
  beside: string[];
  own: OwnLine;
  still?: PageStill;
  /** Pages that person runs. The first is the one a small list points to. */
  links: PageLink[];
  /** The lines of Erkan's that say so. */
  said: Said[];
  /** A last small line, where one is needed. */
  note?: string;
}

export const shoutouts = {
  lede: "A room kept for Erkan, to use as Erkan likes.",
  kept: "This wall, and the frames on it, for whoever Erkan wants to name, in Erkan's own words.",

  /* Empty until Erkan names someone. */
  people: <Friend[]>[],

  /* Where the two people Erkan works beside are. */
  elsewhere: {
    text: "Zarb and TMade Alex, the people Erkan works beside, are in the coach's corner.",
    link: { label: "Go to the coach's corner", href: "/coaching/#beside" },
  },
};
