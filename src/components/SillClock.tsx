"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { ZoneLine } from "@/data/site";
import { openNow, wall, type Session } from "@/util/markets";
import Icon from "./Icon";

/*
 * The strip's line about the time of day, in the house's voice: the part of the day and the time in Pacific
 * time, New York's exchange time beside it, and which exchanges are open ("Afternoon, Pacific time, 15:14. New
 * York 18:14. The exchanges are closed."). It names a time zone and nothing else. It is the trading day's clock
 * from the desk's room, in one line, and it leads there. Regular hours only: it knows no holidays, and it is a
 * clock, not a signal. It changes once a minute, so nothing here moves by itself.
 *
 * Pacific time is the decision of the friend who looks after this house (src/data/site.ts, `sill.time.own`).
 * Without a zone there, the line tells New York time alone, as it did before.
 */

interface Words {
  /** For a screen reader and under the pointer. */
  label: string;
  parts: { night: string; morning: string; afternoon: string; evening: string };
  own: ZoneLine;
  exchange: { zone: string; name: string; place: string };
  one: string;
  two: string;
  three: string;
  none: string;
  href: string;
}

const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 5000);
  return () => clearInterval(t);
};
const minuteNow = () => Math.floor(Date.now() / 60000);
const two = (n: number) => String(n).padStart(2, "0");

export default function SillClock({ sessions, words }: { sessions: Session[]; words: Words }) {
  const minute = useSyncExternalStore(subscribe, minuteNow, () => 0);
  const own = words.own.zone ? words.own : null;
  const ex = words.exchange;
  if (!minute) {
    return (
      <Link href={words.href} className="sill-time" title={words.label}>
        <Icon name="clock" />
        <span className="sill-time-part">{own ? own.name : ex.name}</span>
      </Link>
    );
  }
  const now = new Date(minute * 60000);
  const here = wall(own?.zone ?? ex.zone, now.getTime());
  const there = wall(ex.zone, now.getTime());
  const h = here.hour;
  const part = h < 5 ? words.parts.night : h < 12 ? words.parts.morning : h < 17 ? words.parts.afternoon : h < 21 ? words.parts.evening : words.parts.night;
  const open = openNow(sessions, now).map((m) => m.name);
  const fill = (s: string) => s.replace("{a}", open[0] ?? "").replace("{b}", open[1] ?? "").replace("{c}", open[2] ?? "");
  const said = open.length === 0 ? words.none : fill(open.length === 1 ? words.one : open.length === 2 ? words.two : words.three);
  const time = `${two(here.hour)}:${two(here.minute)}`;
  const exTime = `${two(there.hour)}:${two(there.minute)}`;
  const lead = own ? `${part}, ${own.name},` : `${part} ${ex.place},`;
  const beside = own ? `. ${ex.name} ${exTime}` : "";
  return (
    <Link href={words.href} className="sill-time" title={words.label} aria-label={`${lead} ${time}${beside}. ${said} ${words.label}`}>
      <Icon name="clock" />
      <span>
        <span className="sill-time-part">{lead} </span>
        <time dateTime={time}>{time}</time>
        {own ? (
          <span className="sill-time-open">
            . {ex.name} <time dateTime={exTime}>{exTime}</time>
          </span>
        ) : null}
        <span className="sill-time-open">. {said}</span>
      </span>
    </Link>
  );
}
