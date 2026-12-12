/*
 * The trading day, as the house knows it: New York time, and which of three exchanges are open on their regular
 * hours (Monday to Friday; no holidays are known). The strip at the foot of the screen reads this for its line
 * about the time of day. It reads the visitor's own clock and asks no other site for anything.
 */
export interface Hours {
  id: string;
  name: string;
  zone: string;
  open: string;
  close: string;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const formats = new Map<string, Intl.DateTimeFormat>();

/** The day of the week (0 is Sunday) and the minute of the day, in a place. */
export function local(zone: string, at: Date) {
  let f = formats.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit" });
    formats.set(zone, f);
  }
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(at)) p[x.type] = x.value;
  return { day: DAYS.indexOf(p.weekday), min: (Number(p.hour) % 24) * 60 + Number(p.minute) };
}

const mins = (hm: string) => {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
};

/** The exchanges that are open at this moment, in the order given. */
export function openNow(markets: Hours[], at: Date): Hours[] {
  return markets.filter((m) => {
    const l = local(m.zone, at);
    return l.day >= 1 && l.day <= 5 && l.min >= mins(m.open) && l.min < mins(m.close);
  });
}
