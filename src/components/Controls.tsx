"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { prefix } from "@/data/remembers";
import Icon from "./Icon";

/*
 * The two things a visitor can set: the scheme (Asia or New York) and the heat
 * (Low, Medium, High). Each choice is written on the page's root element, and
 * kept on this device so the next page arrives the same way. Nothing else is kept.
 *
 * In the bar each is one button showing what is chosen now: the scheme with its
 * sun or moon, the heat with the house's own stove knob. Pressing it opens a
 * drawer under it with the choices, one under the other. The drawer closes with
 * Escape (the button takes the focus back), a press anywhere else, a choice made
 * with the pointer, or by tabbing on past it. So the bar's words are never cut off.
 *
 * Once the house has been asked not to remember (the cookie in the corner, or a
 * browser's Global Privacy Control signal), the root is marked data-remember="no":
 * a choice then shows for this visit and is not kept. The names of the two items
 * are in src/data/remembers.ts, with everything else the house keeps.
 */

type Names = Record<string, { name: string; note: string }>;

const root = () => document.documentElement;

export function subscribe(change: () => void) {
  const watch = new MutationObserver(change);
  watch.observe(root(), { attributes: true, attributeFilter: ["data-scheme", "data-heat", "data-remember"] });
  return () => watch.disconnect();
}

export function setChoice(key: "scheme" | "heat" | "welcome", value: string) {
  root().dataset[key] = value;
  /* The script that runs before the first paint may have told the browser "light" by hand: the stylesheet says it from here on. */
  if (key === "scheme") root().style.colorScheme = "";
  if (root().dataset.remember === "no") return;
  try {
    localStorage.setItem(`${prefix}${key}`, value);
  } catch {
    /* A browser that will not keep it still shows it for this visit. */
  }
}

/* The house's own stove knob: its mark turns with the heat (the stylesheet turns it). */
function Knob() {
  return (
    <svg className="knob" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="15" />
      <path className="knob-mark" d="M20 20 V8" />
      <path className="knob-detents" d="M8.5 10.4 l2 1.7 M20 3 v2.6 M31.5 10.4 l-2 1.7" />
    </svg>
  );
}

function Drawer({
  group,
  legend,
  options,
  value,
}: {
  group: "scheme" | "heat";
  legend: string;
  options: Names;
  value: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const now = options[value] ?? Object.values(options)[0];

  useEffect(() => {
    if (!open) return;
    /* A press anywhere else closes the drawer. */
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    /* Escape closes it, and the button takes the focus back. */
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className={`drawer drawer-${group}${open ? " is-open" : ""}`}
      onBlur={(e) => {
        /* Tabbing on past the drawer closes it. */
        if (open && !wrap.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="drawer-button"
        aria-expanded={open}
        aria-controls={id}
        title={`${legend}: ${now.name}`}
        onClick={() => setOpen((o) => !o)}
      >
        {group === "heat" ? <Knob /> : null}
        <span className="sr-only">{legend}: </span>
        {/*
         * Every choice's name is here, and the stylesheet shows the one the page's root says (the script before
         * the first paint writes it), so the bar is right from its first frame and never changes word after.
         */}
        {Object.entries(options).map(([key, o]) => (
          <span key={key} className="drawer-now" data-now={key}>
            {group === "scheme" ? <Icon name={key === "newyork" ? "sun" : "moon"} /> : null}
            <span>{o.name}</span>
          </span>
        ))}
        <Icon name="chevron-down" />
      </button>
      <fieldset id={id} className={`choice choice-${group}`} hidden={!open}>
        <legend>{legend}</legend>
        {Object.entries(options).map(([key, o]) => (
          <label key={key} onPointerUp={() => setOpen(false)}>
            <input type="radio" name={`house-${group}`} value={key} checked={value === key} onChange={() => setChoice(group, key)} />
            <span>
              {group === "scheme" ? <Icon name={key === "newyork" ? "sun" : "moon"} /> : null}
              <b>{o.name}</b>
              <small>{o.note}</small>
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

export default function Controls({
  schemeLabel,
  schemes,
  heatLabel,
  heats,
}: {
  schemeLabel: string;
  schemes: Names;
  heatLabel: string;
  heats: Names;
}) {
  const scheme = useSyncExternalStore(subscribe, () => root().dataset.scheme ?? "asia", () => "asia");
  const heat = useSyncExternalStore(subscribe, () => root().dataset.heat ?? "medium", () => "medium");
  return (
    <div className="controls">
      <Drawer group="scheme" legend={schemeLabel} options={schemes} value={scheme} />
      <Drawer group="heat" legend={heatLabel} options={heats} value={heat} />
    </div>
  );
}
