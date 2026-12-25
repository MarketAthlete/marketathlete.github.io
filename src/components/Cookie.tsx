"use client";

import { useId, useRef, useState } from "react";
import { prefix, remembers, welcomeRound, type Kept } from "@/data/remembers";
import { site } from "@/data/site";
import CardTop from "./CardTop";
import { setChoice } from "./Controls";

/*
 * The cookie in the corner of every page: a small chocolate-chip cookie with a bite missing, drawn in chalk.
 * It is a drawing, and the house sets no cookies. Pressing it opens one card, "What this house remembers":
 * every item kept on this device, by its real name, with what it is for and what is there now; a line that
 * nothing is sent anywhere; and one button, "Ask this house not to remember".
 *
 * The button clears every item on the list and keeps one answer in their place. From then on the house keeps
 * nothing else (see setChoice in Controls.tsx, and the small script in layout.tsx that runs before the first
 * paint). A browser's Global Privacy Control signal counts as the same answer, with nothing kept at all.
 *
 * It is a real button and the browser's own dialog: Escape closes it, and the keyboard goes back to the cookie.
 * Nothing moves. The words and the list are in src/data/remembers.ts; the pattern is in docs/THE-COOKIE.md.
 */

const root = () => document.documentElement;

type Mode = "remembers" | "asked" | "signal" | "blocked";

interface Now {
  mode: Mode;
  /** What is kept under each name at this moment (null: nothing). */
  kept: Record<string, string | null>;
}

const listed: Kept[] = [...remembers.items, remembers.answer, ...remembers.beside.items];

/** Read what is on the device at this moment. */
function read(): Now {
  const kept: Record<string, string | null> = {};
  try {
    for (const k of listed) kept[k.key] = localStorage.getItem(k.key);
  } catch {
    for (const k of listed) kept[k.key] = null;
    return { mode: "blocked", kept };
  }
  const signal = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  return { mode: signal ? "signal" : kept[remembers.answer.key] === "no" ? "asked" : "remembers", kept };
}

/** Clear everything kept at this address under the house's name, listed or not. The answer is kept apart. */
function clear() {
  for (const store of [localStorage, sessionStorage]) {
    for (let i = store.length - 1; i >= 0; i -= 1) {
      const k = store.key(i);
      if (k && k.startsWith(prefix) && k !== remembers.answer.key) store.removeItem(k);
    }
  }
}

/* The cookie, drawn: a round biscuit, two bites taken out of its upper right, five chips and two crumbs. */
export function CookieDrawing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path className="cookie-edge" d="M13.5 3.63 A9 9 0 1 0 20.87 11 A3.2 3.2 0 0 1 15.5 9 A3.2 3.2 0 0 1 13.5 3.63 Z" />
      <g className="cookie-chips">
        <circle cx="8.4" cy="9.6" r="1.15" />
        <circle cx="12.2" cy="13.4" r="1.25" />
        <circle cx="7.7" cy="15.6" r="1" />
        <circle cx="13.4" cy="18.1" r="1.1" />
        <circle cx="16.9" cy="14.4" r="0.95" />
        <circle cx="19.2" cy="4.4" r="0.6" />
        <circle cx="21.7" cy="7.2" r="0.5" />
      </g>
    </svg>
  );
}

export default function Cookie({ close }: { close: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [now, setNow] = useState<Now | null>(null);
  const [said, setSaid] = useState("");

  function open() {
    setNow(read());
    setSaid("");
    ref.current?.showModal();
    /* The card opens at its top each time. */
    ref.current?.querySelector(".cookie-body")?.scrollTo(0, 0);
  }

  /* "Ask this house not to remember": clear the list, keep the one answer, and keep nothing else from here on. */
  function ask() {
    try {
      clear();
      localStorage.setItem(remembers.answer.key, "no");
    } catch {
      /* A browser that keeps nothing has nothing to clear. */
    }
    root().dataset.remember = "no";
    setNow(read());
    setSaid(remembers.asked);
  }

  /* Welcome, from the card: close it, then ask the board by the door to open (Welcome.tsx listens). */
  function welcome() {
    ref.current?.close();
    window.dispatchEvent(new Event("remember:welcome"));
  }

  /* The way back: the answer is taken away, and the two choices (and the board's round) are kept again as they stand. */
  function undo() {
    try {
      localStorage.removeItem(remembers.answer.key);
    } catch {
      /* Nothing was kept, so nothing is taken away. */
    }
    delete root().dataset.remember;
    setChoice("scheme", root().dataset.scheme ?? "asia");
    setChoice("heat", root().dataset.heat ?? "medium");
    setChoice("welcome", welcomeRound);
    setNow(read());
    setSaid(remembers.undone);
  }

  const row = (k: Kept) => {
    const value = now?.kept[k.key] ?? null;
    return (
      <li key={k.key}>
        <b className="cookie-key">{k.key}</b>
        <span className="cookie-what">
          <i>{k.name}.</i> {k.text}
        </span>
        <span className="cookie-now">
          {remembers.now} {value === null ? remembers.nothing : k.shown ? `“${value}”` : remembers.kept}
        </span>
      </li>
    );
  };

  const mode = now?.mode ?? "remembers";

  return (
    <>
      <button type="button" className="sill-cookie" aria-haspopup="dialog" aria-label={remembers.label} title={remembers.label} onClick={open}>
        <CookieDrawing className="cookie" />
      </button>
      <dialog
        ref={ref}
        className="window cookie-card"
        aria-labelledby={id}
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <div className="cookie-head">
          <div className="window-head">
            <h2 id={id} className="cookie-title">
              <CookieDrawing className="cookie cookie-big" />
              {remembers.title}
            </h2>
            <button type="button" className="quiet" onClick={() => ref.current?.close()}>
              {close}
            </button>
          </div>
        </div>

        {/* The list. It scrolls by itself when the screen is short; the keyboard can reach it. */}
        <div className="cookie-body" tabIndex={0} role="group" aria-label={remembers.title}>
          <p className="window-lead">{remembers.lead}</p>

          <ul className="cookie-list">
            {remembers.items.map(row)}
            {row(remembers.answer)}
          </ul>

          <h3 className="window-sub">{remembers.beside.title}</h3>
          <p className="note">{remembers.beside.lead}</p>
          <ul className="cookie-list">{remembers.beside.items.map(row)}</ul>
          <p className="note">{remembers.beside.caveat}</p>

          <h3 className="window-sub">{remembers.fetched}</h3>
          <p className="cookie-none">{remembers.fetchedNone}</p>
          <p className="cookie-sent">{remembers.sent}</p>
          {/* The way back to the board by the door: the card closes, and the board opens. */}
          <p className="cookie-again">
            <span>{remembers.welcomeLead}</span>
            <button type="button" className="quiet" onClick={welcome}>
              {remembers.welcome}
            </button>
          </p>
          <CardTop within=".cookie-body" more={site.ui.moreBelow} top={site.ui.toTopOfCard} foot={site.ui.toFootOfCard} />
        </div>

        {/* The foot: the one button, and what it did. It stays in reach however short the screen is. */}
        <div className="cookie-foot">
          {mode === "signal" ? <p className="cookie-state">{remembers.signal}</p> : null}
          {mode === "blocked" ? <p className="cookie-state">{remembers.blocked}</p> : null}
          {mode === "remembers" || mode === "asked" ? (
            <p className="actions cookie-actions">
              <button type="button" className="button" onClick={mode === "asked" ? undo : ask}>
                {mode === "asked" ? remembers.undo : remembers.ask}
              </button>
            </p>
          ) : null}
          <p className="cookie-state" role="status">
            {said || (mode === "asked" ? remembers.standing : "")}
          </p>
        </div>
      </dialog>
    </>
  );
}
