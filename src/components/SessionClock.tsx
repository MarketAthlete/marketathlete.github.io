"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { ClockSession } from "@/data/desk";
import { dayOf, spans, stateOf, wall, type Span } from "@/util/markets";
import Mark from "./Mark";

/*
 * The clock in the desk's room: one day on New York time, with the hours the world's exchanges keep drawn round
 * it as rings, a hand at now, and a second hand. Erkan's mark is its middle, lit by night like the sign on the
 * wall. Beside it stand a small clock in figures and the key to the rings, which says of each whether it is open
 * now and for how long. Everything reads the visitor's own clock, to the second, and asks no other site for
 * anything.
 *
 * Each ring is one session, worked out in its exchange's own time zone (src/util/markets.ts), so it moves with
 * that place's change of clocks all year: nothing here assumes New York's distance from anywhere. Its hours are
 * the exchange's own, read on its own page (src/data/desk.ts). A ring shows the trading day under way, or else the
 * next one; it is bright while the session is open and faint while it is shut. Regular hours only: it knows no
 * holidays. It is a clock, not a signal.
 *
 * The colours are a key, not a mood: a colour for each session. The futures market is chalk, the frame the others
 * sit in; Sydney amber, Tokyo orchid, Hong Kong gold; Frankfurt and London two steps of dusk; New York the house's
 * own vermilion (deep for the morning, pale for the afternoon, the close a block in the ink). No ring is ever red
 * against green, and cyan is only the hand at now.
 *
 * What moves by itself is the second hand and the seconds beside it. At Low heat, and for a visitor who asks for
 * less motion, the stylesheet leaves both out: the clock then changes once a minute.
 */

export interface ClockWords {
  now: string;
  open: string;
  closed: string;
  opensIn: string;
  closesIn: string;
  keyTitle: string;
  onNewYork: string;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const NY = "America/New_York";
/* The drawing is 400 across; its middle is at 200. */
const C = 200;
/* From the outside in: the numbers, the rim, the first ring and the step between rings, the hand, and the mark. */
const R = { number: 181, rim: 160, first: 144, step: 12, hand: 156, inner: 60 };

/* A new second is looked for five times a second, so the hand never lags one. */
const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 200);
  return () => clearInterval(t);
};
const secondNow = () => Math.floor(Date.now() / 1000);

const two = (n: number) => String(n).padStart(2, "0");
const clock = (m: number) => `${two(Math.floor(m / 60) % 24)}:${two(Math.floor(m % 60))}`;
/* A time in the key: to the minute, and to the second where the exchange gives one (Sydney's 9:59:45). */
const stamp = (m: number) => {
  const s = Math.round((m % 1) * 60) % 60;
  return s ? `${clock(m)}:${two(s)}` : clock(m);
};
/* How long, in words a scoreboard would use. */
function span(ms: number) {
  const m = Math.max(1, Math.ceil(ms / 60000));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ${two(m % 60)} min`;
  return `${Math.floor(h / 24)} d ${h % 24} h`;
}
/* A place on the dial: `turn` is how far round, from 0 at the top to 1; `r` is how far out. */
const at = (turn: number, r: number): [number, number] => {
  const a = turn * Math.PI * 2;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};
const xy = ([x, y]: [number, number]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
/* The minute of New York's day at a moment, with its seconds. */
const nyMinute = (t: number) => {
  const w = wall(NY, t);
  return w.min + w.second / 60;
};

interface Drawn {
  span: Span;
  /** Where it starts and ends on New York's day, in minutes. */
  from: number;
  to: number;
  path: string;
}

export default function SessionClock({ sessions, words }: { sessions: ClockSession[]; words: ClockWords }) {
  const second = useSyncExternalStore(subscribe, secondNow, () => 0);
  const minute = Math.floor(second / 60);
  const [lit, setLit] = useState<string | null>(null);

  /* Once a minute: every session's stretches as real moments, and the day each ring draws, on New York's clock. */
  const plan = useMemo(() => {
    if (!minute) return null;
    const t = minute * 60000;
    return sessions.map((s, i) => {
      const list = spans(s, t);
      const r = R.first - i * R.step;
      const drawn: Drawn[] = dayOf(list, t).map((x) => {
        const from = nyMinute(x.start);
        const to = nyMinute(x.end);
        const long = (x.end - x.start) / 60000 > 720 ? 1 : 0;
        return { span: x, from, to, path: `M${xy(at(from / 1440, r))} A${r} ${r} 0 ${long} 1 ${xy(at(to / 1440, r))}` };
      });
      return { s, r, list, drawn };
    });
  }, [minute, sessions]);

  const now = second ? second * 1000 : 0;
  const ny = now ? wall(NY, now) : null;
  const rows =
    plan?.map((p) => {
      const st = stateOf(p.list, now);
      return {
        ...p,
        open: st.open,
        text: `${st.open ? words.open : words.closed}, ${st.open ? words.closesIn : words.opensIn} ${span(st.wait)}`,
      };
    }) ?? null;

  /* The hand at now goes once round in a day; the second hand, once round in a minute. */
  const day = ny ? (ny.min + ny.second / 60) / 1440 : null;
  const tip = day !== null ? at(day, R.hand) : null;
  const openNames = rows?.filter((r) => r.open).map((r) => r.s.name) ?? [];
  const label = ny ? `${words.now} ${clock(ny.min)}. ${words.open}: ${openNames.join(", ") || "none"}.` : words.now;

  return (
    <div className="clock">
      <div className="clock-dial">
        <svg viewBox="0 0 400 400" className={lit ? "clock-face is-pointing" : "clock-face"} role="img" aria-label={label}>
          {/* The numbers: every third hour, outside the rim, where nothing crosses them. */}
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
          {sessions.map((s, i) => (
            <circle key={s.id} cx={C} cy={C} r={R.first - i * R.step} className="clock-track" />
          ))}
          {rows?.map((row) => (
            <g
              key={row.s.id}
              className={`clock-ring band-${row.s.group} ring-${row.s.id}${row.open ? " is-open" : ""}${lit === row.s.id ? " is-lit" : ""}`}
              onMouseEnter={() => setLit(row.s.id)}
              onMouseLeave={() => setLit(null)}
            >
              <title>{`${row.s.name}: ${row.text}`}</title>
              {row.drawn.map((d) => (
                <path key={d.span.start} d={d.path} className={`clock-arc part-${d.span.part}`} />
              ))}
              {/* A wider, unseen line under the pointer, so a thin ring is easy to point at. */}
              {row.drawn.map((d) => (
                <path key={`hit-${d.span.start}`} d={d.path} className="clock-hit" />
              ))}
              {/* Where two stretches meet (New York's midday, and the close), a hairline of the page between them. */}
              {row.drawn.slice(1).map((d, k) =>
                Math.abs(d.from - row.drawn[k].to) < 0.5 ? (
                  <path key={`gap-${d.span.start}`} d={`M${xy(at(d.from / 1440, row.r - 6))} L${xy(at(d.from / 1440, row.r + 6))}`} className="clock-gap" />
                ) : null,
              )}
            </g>
          ))}
          {/* The second hand: thin, in the flame. It is left out at Low heat and where less motion is asked for. */}
          {ny ? <path className="clock-second" d={`M${xy(at(ny.second / 60, R.inner))} L${xy(at(ny.second / 60, R.first + 6))}`} /> : null}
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
          <time className="clock-digits" dateTime={ny ? `${clock(ny.min)}:${two(ny.second)}` : undefined}>
            {ny ? clock(ny.min) : "--:--"}
            <span className="clock-digits-sec">{ny ? `:${two(ny.second)}` : ":--"}</span>
          </time>
          <span className="clock-digital-day">{ny ? DAY_NAMES[ny.day] : " "}</span>
        </p>
        {/* The key: each ring, from the outside in, in its colour, with whether it is open now. */}
        <h3 className="clock-key-title">{words.keyTitle}</h3>
        <ol className="clock-key">
          {sessions.map((s, i) => {
            const row = rows?.[i];
            const named = s.group === "newyork";
            return (
              <li
                key={s.id}
                className={`band-${s.group} ring-${s.id}${row?.open ? " is-open" : ""}${lit === s.id ? " is-lit" : ""}`}
                onMouseEnter={() => setLit(s.id)}
                onMouseLeave={() => setLit(null)}
              >
                <span className="clock-swatch" aria-hidden="true">
                  {s.parts.map((p, k) => (
                    <i key={`${p.from}-${k}`} className={`part-${k}`} />
                  ))}
                </span>
                <span className="clock-key-name">{s.name}</span>
                <span className="clock-key-state">{row ? row.text : "…"}</span>
                <span className="clock-key-hours">
                  {row
                    ? `${row.drawn.map((d) => `${named && s.parts[d.span.part].name ? `${s.parts[d.span.part].name} ` : ""}${stamp(d.from)}–${stamp(d.to)}`).join(", ")} ${words.onNewYork}`
                    : s.what}
                </span>
                {s.note ? <span className="clock-key-note">{s.note}</span> : null}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
