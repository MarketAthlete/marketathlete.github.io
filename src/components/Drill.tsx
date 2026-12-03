"use client";

import { useEffect, useRef, useState } from "react";

/*
 * The drill: three reps, one for each of Erkan's three words. Hold, wait for
 * the marker to meet the line, and let go on it. It scores nothing and keeps
 * nothing. It works with a finger, a mouse, or the space bar.
 */

export interface DrillWords {
  hold: string;
  holdHelp: string;
  again: string;
  reps: { word: string; cue: string }[];
  results: { on: string; early: string; late: string };
  done: string;
}

/* How far along the marker is, t milliseconds into each rep. 1 is the line. */
const PATHS: ((t: number) => number)[] = [
  (t) => t / 2300,
  (t) => {
    const s = t / 1000;
    if (s < 1.2) return 0.74 * (s / 1.2);
    if (s < 2.0) return 0.74 - 0.11 * ((s - 1.2) / 0.8);
    if (s < 3.0) return 0.63 + 0.26 * (s - 2.0);
    if (s < 3.8) return 0.89 - 0.08 * ((s - 3.0) / 0.8);
    return 0.81 + 0.19 * ((s - 3.8) / 2.2);
  },
  (t) => Math.pow(t / 1500, 1.7),
];

type Result = "on" | "early" | "late";

export default function Drill({ words }: { words: DrillWords }) {
  const [rep, setRep] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [holding, setHolding] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const run = useRef({ start: 0, frame: 0, p: 0, on: false });

  const done = results.length >= words.reps.length;
  const shown = Math.min(rep, words.reps.length - 1);
  const last = results[results.length - 1];

  const finish = (p: number) => {
    const r = run.current;
    if (!r.on) return;
    r.on = false;
    cancelAnimationFrame(r.frame);
    setHolding(false);
    setResults((all) => [...all, p < 0.955 ? "early" : p > 1.045 ? "late" : "on"]);
  };

  const press = () => {
    const r = run.current;
    if (r.on) return;
    if (done) {
      setResults([]);
      setRep(0);
      track.current?.style.setProperty("--p", "0");
      return;
    }
    const index = results.length;
    setRep(index);
    r.on = true;
    r.p = 0;
    r.start = performance.now();
    setHolding(true);
    const step = (now: number) => {
      r.p = PATHS[index](now - r.start);
      track.current?.style.setProperty("--p", String(Math.min(r.p, 1.2)));
      if (r.p >= 1.18) return finish(r.p);
      r.frame = requestAnimationFrame(step);
    };
    r.frame = requestAnimationFrame(step);
  };

  const release = () => finish(run.current.p);

  useEffect(() => {
    const r = run.current;
    return () => cancelAnimationFrame(r.frame);
  }, []);

  return (
    <div className="drill">
      <ol className="drill-reps">
        {words.reps.map((w, i) => (
          <li key={w.word} className={i === shown && !done ? "is-now" : undefined} aria-current={i === shown && !done ? "step" : undefined}>
            <b>{w.word}</b>
            <span>{results[i] ? words.results[results[i]] : w.cue}</span>
          </li>
        ))}
      </ol>
      <div className="drill-track" ref={track} aria-hidden="true">
        <span className="drill-line" />
        <span className="drill-marker" />
      </div>
      <p className="drill-say" role="status">
        {done ? words.done : last && !holding ? words.results[last] : words.reps[shown].cue}
      </p>
      <button
        type="button"
        className={`button drill-button${holding ? " is-held" : ""}`}
        onPointerDown={(e) => {
          if (!done) e.currentTarget.setPointerCapture(e.pointerId);
          press();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            press();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") release();
        }}
      >
        {done ? words.again : words.hold}
      </button>
      <p className="note">{words.holdHelp}</p>
    </div>
  );
}
