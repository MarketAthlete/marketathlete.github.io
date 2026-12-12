"use client";

import { useSyncExternalStore } from "react";
import { prefix } from "@/data/remembers";
import Icon from "./Icon";

/*
 * The two things a visitor can set: the scheme (Asia or New York) and the heat
 * (Low, Medium, High). Each choice is written on the page's root element, and
 * kept on this device so the next page arrives the same way. Nothing else is kept.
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

export function setChoice(key: "scheme" | "heat", value: string) {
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

function Choice({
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
  return (
    <fieldset className={`choice choice-${group}`}>
      <legend>{legend}</legend>
      {group === "heat" ? (
        <svg className="knob" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="15" />
          <path className="knob-mark" d="M20 20 V8" />
          <path className="knob-detents" d="M8.5 10.4 l2 1.7 M20 3 v2.6 M31.5 10.4 l-2 1.7" />
        </svg>
      ) : null}
      {Object.entries(options).map(([id, o]) => (
        <label key={id} title={o.note}>
          <input
            type="radio"
            name={`house-${group}`}
            value={id}
            checked={value === id}
            onChange={() => setChoice(group, id)}
          />
          <span>
            {group === "scheme" ? <Icon name={id === "newyork" ? "sun" : "moon"} /> : null}
            {o.name}
          </span>
        </label>
      ))}
    </fieldset>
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
      <Choice group="scheme" legend={schemeLabel} options={schemes} value={scheme} />
      <Choice group="heat" legend={heatLabel} options={heats} value={heat} />
    </div>
  );
}
