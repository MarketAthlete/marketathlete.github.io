"use client";

import { useSyncExternalStore } from "react";
import Mark from "./Mark";

/*
 * The clock in the desk's room: one day, on New York time, with the hours three
 * exchanges are open drawn round it, a hand at now, and a second hand. Erkan's
 * mark is its middle, lit by night like the sign on the wall. Beside it stands a
 * small clock in figures. Both read the visitor's own clock, to the second, and
 * ask no other site for anything. Regular hours only: it knows no holidays. It
 * is a clock, not a signal.
 *
 * Every number stands outside the ring, on clear ground, in the ink of the page,
 * so each is easy to read in both schemes.
 *
 * What moves by itself is the second hand and the seconds beside it. At Low
 * heat, and for a visitor who asks for less motion, the stylesheet leaves both
 * out: the clock then shows hours and minutes, and changes once a minute.
 */

export interface Market {
  id: string;
  name: string;
  zone: string;
  open: string;
  close: string;
}

export interface ClockWords {
  now: string;
  open: string;
  closed: string;
  opensIn: string;
  closesIn: string;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const NY = "America/New_York";
/* The drawing is 400 across; its middle is at 200. */
const C = 200;
/* From the outside in: the numbers, the rim, the three markets' rings, and the mark at the middle. */
const R = { number: 181, rim: 160, ring: 141, step: 18, hand: 156, inner: 60 };

/* A new second is looked for five times a second, so the hand never lags one. */
const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 200);
  return () => clearInterval(t);
};
const secondNow = () => Math.floor(Date.now() / 1000);

const formats = new Map<string, Intl.DateTimeFormat>();
function local(zone: string, at: Date) {
  let f = formats.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    formats.set(zone, f);
  }
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(at)) p[x.type] = x.value;
  return { day: DAYS.indexOf(p.weekday), min: (Number(p.hour) % 24) * 60 + Number(p.minute), sec: Number(p.second) };
}

const mins = (hm: string) => {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
};
const two = (n: number) => String(n).padStart(2, "0");
const span = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${two(m % 60)} min` : `${m} min`);
const clock = (m: number) => `${two(Math.floor(m / 60))}:${two(m % 60)}`;
/* A place on the dial: `turn` is how far round, from 0 at the top to 1; `r` is how far out. */
const at = (turn: number, r: number): [number, number] => {
  const a = turn * Math.PI * 2;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};
const xy = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export default function SessionClock({ markets, words }: { markets: Market[]; words: ClockWords }) {
  const second = useSyncExternalStore(subscribe, secondNow, () => 0);
  const now = second ? new Date(second * 1000) : null;
  const ny = now ? local(NY, now) : null;

  const rows = markets.map((m, i) => {
    const o = mins(m.open);
    const c = mins(m.close);
    const r = R.ring - i * R.step;
    if (!now || !ny) return { m, r, arc: null as string | null, isOpen: false, text: "" };
    const l = local(m.zone, now);
    const weekday = l.day >= 1 && l.day <= 5;
    const isOpen = weekday && l.min >= o && l.min < c;
    let wait: number;
    if (isOpen) wait = c - l.min;
    else if (weekday && l.min < o) wait = o - l.min;
    else wait = 1440 - l.min + o + (l.day === 5 ? 2 : l.day === 6 ? 1 : 0) * 1440;
    /* Where this market's hours fall on a New York day. */
    const ahead = (l.min - ny.min + 1440) % 1440;
    const s = (o - ahead + 1440) % 1440;
    const e = (c - ahead + 1440) % 1440;
    const big = (e - s + 1440) % 1440 > 720 ? 1 : 0;
    return {
      m,
      r,
      arc: `M${xy(at(s / 1440, r))} A${r} ${r} 0 ${big} 1 ${xy(at(e / 1440, r))}`,
      isOpen,
      text: `${isOpen ? words.open : words.closed}, ${isOpen ? words.closesIn : words.opensIn} ${span(wait)}`,
    };
  });

  /* The hand at now goes once round in a day; the second hand, once round in a minute. */
  const day = ny ? (ny.min + ny.sec / 60) / 1440 : null;
  const tip = day !== null ? at(day, R.hand) : null;

  return (
    <div className="clock">
      <div className="clock-dial">
        <svg viewBox="0 0 400 400" className="clock-face" role="img" aria-label={ny ? `${words.now} ${clock(ny.min)}` : words.now}>
          {/* The numbers: every third hour, outside the ring, where nothing crosses them. */}
          {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => {
            const [x, y] = at(h / 24, R.number);
            return (
              <text key={h} x={x} y={y} className={h % 6 ? "clock-hour" : "clock-hour is-quarter"}>
                {h}
              </text>
            );
          })}
          <circle cx={C} cy={C} r={R.rim} className="clock-rim" />
          {Array.from({ length: 24 }, (_, h) => (
            <path key={h} d={`M${xy(at(h / 24, R.rim))} L${xy(at(h / 24, R.rim - (h % 3 ? 5 : 10)))}`} className={h % 3 ? "clock-tick" : "clock-tick is-third"} />
          ))}
          {rows.map((row) => (
            <g key={row.m.id} className={row.isOpen ? "clock-market is-open" : "clock-market"}>
              <circle cx={C} cy={C} r={row.r} className="clock-track" />
              {row.arc ? <path d={row.arc} className="clock-arc" /> : null}
            </g>
          ))}
          {/* The second hand: thin, in the flame. It is left out at Low heat and where less motion is asked for. */}
          {ny ? <path className="clock-second" d={`M${xy(at(ny.sec / 60, R.inner))} L${xy(at(ny.sec / 60, R.ring + 6))}`} /> : null}
          {/* The hand at now: the pilot's light. It starts outside the mark, so the mark is never crossed. */}
          {day !== null && tip ? (
            <g className="clock-hand">
              <path d={`M${xy(at(day, R.inner))} L${xy(tip)}`} />
              <circle cx={tip[0]} cy={tip[1]} r="6.5" />
            </g>
          ) : null}
        </svg>
        {/* Erkan's mark is the middle of the clock: the same sign as on the wall, lit by night. */}
        <Mark size={104} className="clock-sign" />
      </div>

      <div className="clock-side">
        {/* The small clock in figures: New York time, to the second. */}
        <p className="clock-digital">
          <span className="clock-digital-label">{words.now}</span>
          <time className="clock-digits" dateTime={ny ? `${clock(ny.min)}:${two(ny.sec)}` : undefined}>
            {ny ? clock(ny.min) : "--:--"}
            <span className="clock-digits-sec">{ny ? `:${two(ny.sec)}` : ":--"}</span>
          </time>
          <span className="clock-digital-day">{ny ? DAY_NAMES[ny.day] : " "}</span>
        </p>
        <dl className="clock-read">
          {rows.map((row) => (
            <div key={row.m.id} className={row.isOpen ? "is-open" : undefined}>
              <dt>
                {row.m.name} <span className="note">{`${row.m.open} to ${row.m.close}`}</span>
              </dt>
              <dd>{row.text || "…"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
