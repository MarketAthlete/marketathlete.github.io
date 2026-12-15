"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { welcomeRound } from "@/data/remembers";
import { site } from "@/data/site";
import CardTop from "./CardTop";
import Icon from "./Icon";
import { setChoice, subscribe } from "./Controls";
import Mark from "./Mark";

/*
 * The board by the door. A first visit is shown it once: choose the light,
 * choose the heat, and go in. Each choice shows at once on the page behind.
 *
 * Closing it keeps the scheme and the heat as they stand, and one word of its
 * own: the board's round (welcomeRound). The small script in the layout reads
 * those on the next page: a choice and this round, and this visitor has been
 * in before; an earlier round, and the board is shown once more. It opens
 * again from its button, from the cookie's card, or with ?welcome=again.
 *
 * If the house has been asked not to remember, closing it keeps nothing: the
 * two choices show for this visit, and the board's small line says so.
 */

interface Words {
  label: string;
  title: string;
  sub: string;
  schemeTitle: string;
  arrive: Record<string, string>;
  heatTitle: string;
  doorsTitle: string;
  doors: { name: string; line: string; href: string }[];
  enter: string;
  small: string;
  /** The small line when the house has been asked not to remember. */
  smallForgets: string;
}

type Names = Record<string, { name: string; note: string }>;

const root = () => document.documentElement;

/* The visitor is in: keep the two choices and the board's round, and let the plan draw itself. */
function arrived() {
  const d = root().dataset;
  setChoice("scheme", d.scheme ?? "asia");
  setChoice("heat", d.heat ?? "medium");
  setChoice("welcome", welcomeRound);
  d.arrived = "";
  if (/[?&]welcome=again/.test(location.search)) {
    history.replaceState(null, "", location.pathname + location.hash);
  }
}

export default function Welcome({
  words,
  schemes,
  heats,
}: {
  words: Words;
  schemes: Names;
  heats: Names;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const scheme = useSyncExternalStore(subscribe, () => root().dataset.scheme ?? "asia", () => "asia");
  const heat = useSyncExternalStore(subscribe, () => root().dataset.heat ?? "medium", () => "medium");
  const forgets = useSyncExternalStore(subscribe, () => root().dataset.remember === "no", () => false);

  useEffect(() => {
    if (!("arrived" in root().dataset) && !ref.current?.open) ref.current?.showModal();
    /* The cookie's card has a Welcome button too: it sends this, and the board opens. */
    const again = () => {
      if (!ref.current?.open) ref.current?.showModal();
    };
    window.addEventListener("remember:welcome", again);
    return () => window.removeEventListener("remember:welcome", again);
  }, []);

  const close = () => ref.current?.close();

  return (
    <>
      {/* The porch light: Tabler's bulb, lit in the pilot's cyan. */}
      <button type="button" className="sill-welcome" onClick={() => ref.current?.showModal()}>
        <Icon name="bulb" />
        {words.label}
      </button>
      <dialog
        ref={ref}
        className="window welcome"
        aria-labelledby={id}
        onClose={arrived}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
      >
        <div className="window-inner welcome-inner">
          {/* The board opens at its top: the title takes the first focus, so nothing scrolls away on a phone. */}
          <div className="welcome-head">
            <Mark size={56} className="welcome-mark" />
            <h2 id={id} className="welcome-title" tabIndex={-1} autoFocus>
              {words.title}
            </h2>
          </div>
          <p className="welcome-sub">{words.sub}</p>

          <fieldset className="welcome-row">
            <legend>{words.schemeTitle}</legend>
            <div className="welcome-tiles">
              {Object.entries(schemes).map(([k, o]) => (
                <label key={k} className={`welcome-tile welcome-tile-${k}`}>
                  <input
                    type="radio"
                    name="welcome-scheme"
                    value={k}
                    checked={scheme === k}
                    onChange={() => setChoice("scheme", k)}
                  />
                  <span>
                    <b>{o.name}</b>
                    <small>{words.arrive[k]}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="welcome-row">
            <legend>{words.heatTitle}</legend>
            <div className="welcome-tiles welcome-heats">
              {Object.entries(heats).map(([k, o]) => (
                <label key={k} className={`welcome-tile welcome-heat-${k}`}>
                  <input
                    type="radio"
                    name="welcome-heat"
                    value={k}
                    checked={heat === k}
                    onChange={() => setChoice("heat", k)}
                  />
                  <span>
                    <i aria-hidden="true" />
                    <b>{o.name}</b>
                    <small>{o.note}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="welcome-row">
            <h3>{words.doorsTitle}</h3>
            <ul className="welcome-doors">
              {words.doors.map((d) => (
                <li key={d.href}>
                  <Link href={d.href} onClick={close}>
                    <b>{d.name}</b>
                    <small>{d.line}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <p className="actions welcome-actions">
            <button type="button" className="button" onClick={close}>
              {words.enter}
            </button>
            <span className="note">{forgets ? words.smallForgets : words.small}</span>
          </p>
          <CardTop more={site.ui.moreBelow} top={site.ui.toTopOfCard} />
        </div>
      </dialog>
    </>
  );
}
