/*
 * The trading day, as the house knows it: the hours each exchange keeps, worked out in that exchange's own time
 * zone, so that each place's own change of clocks (summer time, or none) moves its hours as it moves them there.
 * Nothing here knows a holiday. It reads the visitor's own clock and asks no other site for anything.
 *
 * The hours themselves are words in src/data/desk.ts, each from the exchange's own page.
 */

/** One stretch of a session, in its own zone's clock: "09:00" to "11:30". A stretch whose end comes before its start runs past midnight. */
export interface Part {
  from: string;
  to: string;
  /** A name for this stretch, when a session has more than one kind ("Morning", "Afternoon", "The close"). */
  name?: string;
}

export interface Session {
  id: string;
  /** What the house calls it: a place, or the market's own name. */
  name: string;
  /** Which colour it is drawn in. */
  group: "globex" | "asia" | "europe" | "newyork";
  /** The exchange's own time zone, by its standard name. */
  zone: string;
  /** The days its first stretch begins on, in its own zone: 0 is Sunday, 6 is Saturday. */
  starts: number[];
  parts: Part[];
}

/** A stretch on a real day: when it begins and ends, as moments, and which stretch of the session it is. */
export interface Span {
  part: number;
  start: number;
  end: number;
  /** Which local day it began on, counted from today in the session's own zone. */
  day: number;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const formats = new Map<string, Intl.DateTimeFormat>();

function format(zone: string) {
  let f = formats.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formats.set(zone, f);
  }
  return f;
}

/** The clock and the calendar in a place, at a moment. */
export function wall(zone: string, at: number) {
  const p: Record<string, string> = {};
  for (const x of format(zone).formatToParts(new Date(at))) p[x.type] = x.value;
  const hour = Number(p.hour) % 24;
  return {
    year: Number(p.year),
    month: Number(p.month),
    date: Number(p.day),
    day: DAY_NAMES.indexOf(p.weekday),
    hour,
    minute: Number(p.minute),
    second: Number(p.second),
    /** The minute of the day, whole. */
    min: hour * 60 + Number(p.minute),
  };
}

/** The day of the week (0 is Sunday) and the minute of the day, in a place. */
export function local(zone: string, at: Date) {
  const w = wall(zone, at.getTime());
  return { day: w.day, min: w.min };
}

/** How far a place's clock stands ahead of UTC at a moment, in milliseconds. */
function ahead(zone: string, at: number) {
  const w = wall(zone, at);
  return Date.UTC(w.year, w.month - 1, w.date, w.hour, w.minute, w.second) - Math.floor(at / 1000) * 1000;
}

/** The moment a place's clock shows a time on a day of its calendar. */
function moment(zone: string, year: number, month: number, date: number, minutes: number) {
  const guess = Date.UTC(year, month - 1, date) + Math.round(minutes * 60000);
  let t = guess - ahead(zone, guess);
  const again = guess - ahead(zone, t);
  if (again !== t) t = again;
  return t;
}

/** "09:59:45" as minutes of the day. */
export const minutesOf = (hm: string) => {
  const [h, m, s = 0] = hm.split(":").map(Number);
  return h * 60 + m + s / 60;
};

/** Every stretch of a session from two days ago to eight days on, as real moments, in order. */
export function spans(s: Session, at: number): Span[] {
  const today = wall(s.zone, at);
  const out: Span[] = [];
  for (let k = -2; k <= 8; k += 1) {
    const day = (((today.day + k) % 7) + 7) % 7;
    if (!s.starts.includes(day)) continue;
    const d = new Date(Date.UTC(today.year, today.month - 1, today.date + k));
    const next = new Date(Date.UTC(today.year, today.month - 1, today.date + k + 1));
    s.parts.forEach((p, i) => {
      const from = minutesOf(p.from);
      const to = minutesOf(p.to);
      const start = moment(s.zone, d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), from);
      const end =
        to > from
          ? moment(s.zone, d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), to)
          : moment(s.zone, next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), to);
      out.push({ part: i, start, end, day: k });
    });
  }
  return out.sort((a, b) => a.start - b.start);
}

/** Whether a session is open at a moment, which stretch it is in, and how long until that changes. */
export function stateOf(list: Span[], at: number) {
  const now = list.find((x) => x.start <= at && at < x.end);
  if (now) {
    /* Stretches that meet (the morning, then the afternoon) count as one until the session really stops. */
    let end = now.end;
    for (const x of list) if (x.start === end) end = x.end;
    return { open: true, part: now.part, wait: end - at };
  }
  const next = list.find((x) => x.start > at);
  return { open: false, part: -1, wait: next ? next.start - at : 0 };
}

/** The stretches of one trading day: the one under way, or else the next. This is what the dial draws. */
export function dayOf(list: Span[], at: number): Span[] {
  const first = list.find((x) => x.end > at);
  return first ? list.filter((x) => x.day === first.day) : [];
}

/** The sessions open at a moment, in the order given. */
export function openNow<T extends Session>(sessions: T[], at: Date): T[] {
  const t = at.getTime();
  return sessions.filter((s) => stateOf(spans(s, t), t).open);
}
