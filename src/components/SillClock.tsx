"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { local, openNow, type Hours } from "@/util/markets";

/*
 * The strip's line about the time of day, in the house's voice: the part of the day in New York, the time there,
 * and which exchanges are open ("Evening in New York, 20:14. Tokyo is open."). It is the trading day's clock
 * from the desk's room, in one line, and it leads there. Regular hours only: it knows no holidays, and it is a
 * clock, not a signal. It changes once a minute, so nothing here moves by itself.
 */

interface Words {
  /** For a screen reader and under the pointer. */
  label: string;
  parts: { night: string; morning: string; afternoon: string; evening: string };
  /** "in New York". */
  place: string;
  one: string;
  two: string;
  three: string;
  none: string;
  href: string;
}

const NY = "America/New_York";
const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 5000);
  return () => clearInterval(t);
};
const minuteNow = () => Math.floor(Date.now() / 60000);
const two = (n: number) => String(n).padStart(2, "0");

export default function SillClock({ markets, words }: { markets: Hours[]; words: Words }) {
  const minute = useSyncExternalStore(subscribe, minuteNow, () => 0);
  if (!minute) {
    return (
      <Link href={words.href} className="sill-time" title={words.label}>
        <span className="sill-time-part">{words.place.replace(/^in /, "")}</span>
      </Link>
    );
  }
  const now = new Date(minute * 60000);
  const ny = local(NY, now);
  const h = Math.floor(ny.min / 60);
  const part = h < 5 ? words.parts.night : h < 12 ? words.parts.morning : h < 17 ? words.parts.afternoon : h < 21 ? words.parts.evening : words.parts.night;
  const open = openNow(markets, now).map((m) => m.name);
  const fill = (s: string) => s.replace("{a}", open[0] ?? "").replace("{b}", open[1] ?? "").replace("{c}", open[2] ?? "");
  const said = open.length === 0 ? words.none : fill(open.length === 1 ? words.one : open.length === 2 ? words.two : words.three);
  const time = `${two(h)}:${two(ny.min % 60)}`;
  return (
    <Link href={words.href} className="sill-time" title={words.label} aria-label={`${part} ${words.place}, ${time}. ${said} ${words.label}`}>
      <span className="sill-time-part">
        {part} {words.place},{" "}
      </span>
      <time dateTime={time}>{time}</time>
      <span className="sill-time-open">. {said}</span>
    </Link>
  );
}
