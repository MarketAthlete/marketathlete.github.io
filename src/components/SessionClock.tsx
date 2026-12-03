"use client";

import { useSyncExternalStore } from "react";

/*
 * The clock on the desk: one day, on New York time, with the hours three
 * exchanges are open drawn round it and a hand at now. It reads the visitor's
 * own clock and asks no other site for anything. Regular hours only: it knows
 * no holidays. It is a clock, not a signal.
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
const NY = "America/New_York";
const C = 160;

const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 15000);
  return () => clearInterval(t);
};
const minuteNow = () => Math.floor(Date.now() / 60000);

function local(zone: string, at: Date) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit" });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(at)) p[x.type] = x.value;
  return { day: DAYS.indexOf(p.weekday), min: (Number(p.hour) % 24) * 60 + Number(p.minute) };
}

const mins = (hm: string) => {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
};
const span = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min` : `${m} min`);
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const at = (m: number, r: number): [number, number] => {
  const a = (m / 1440) * Math.PI * 2;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};

export default function SessionClock({ markets, words }: { markets: Market[]; words: ClockWords }) {
  const minute = useSyncExternalStore(subscribe, minuteNow, () => 0);
  const now = minute ? new Date(minute * 60000) : null;
  const ny = now ? local(NY, now) : null;

  const rows = markets.map((m, i) => {
    const o = mins(m.open);
    const c = mins(m.close);
    if (!now || !ny) return { m, r: 126 - i * 17, arc: null as string | null, isOpen: false, text: "" };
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
    const r = 126 - i * 17;
    const [x1, y1] = at(s, r);
    const [x2, y2] = at(e, r);
    const big = (e - s + 1440) % 1440 > 720 ? 1 : 0;
    return {
      m,
      r,
      arc: `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${big} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      isOpen,
      text: `${isOpen ? words.open : words.closed}, ${isOpen ? words.closesIn : words.opensIn} ${span(wait)}`,
    };
  });

  const hand = ny ? at(ny.min, 138) : null;

  return (
    <div className="clock">
      <svg viewBox="0 0 320 320" className="clock-face" role="img" aria-label={ny ? `${words.now} ${clock(ny.min)}` : words.now}>
        <circle cx={C} cy={C} r="146" className="clock-rim" />
        {[0, 6, 12, 18].map((h) => {
          const [x, y] = at(h * 60, 118 - 60);
          return (
            <text key={h} x={x} y={y + 5} className="clock-hour">
              {h === 0 ? "0" : h}
            </text>
          );
        })}
        {Array.from({ length: 24 }, (_, h) => {
          const [x1, y1] = at(h * 60, 146);
          const [x2, y2] = at(h * 60, h % 6 ? 141 : 136);
          return <path key={h} d={`M${x1} ${y1} L${x2} ${y2}`} className="clock-tick" />;
        })}
        {rows.map((row) => (
          <g key={row.m.id} className={row.isOpen ? "clock-market is-open" : "clock-market"}>
            <circle cx={C} cy={C} r={row.r} className="clock-track" />
            {row.arc ? <path d={row.arc} className="clock-arc" /> : null}
          </g>
        ))}
        {hand ? (
          <g className="clock-hand">
            <path d={`M${C} ${C} L${hand[0].toFixed(1)} ${hand[1].toFixed(1)}`} />
            <circle cx={hand[0]} cy={hand[1]} r="5" />
          </g>
        ) : null}
        <circle cx={C} cy={C} r="4" className="clock-pin" />
      </svg>
      <dl className="clock-read">
        <div>
          <dt>{words.now}</dt>
          <dd>{ny ? clock(ny.min) : "--:--"}</dd>
        </div>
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
  );
}
