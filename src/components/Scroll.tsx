"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

/*
 * How far down the page the visitor is, shown three ways, each in the house's own hand:
 *   a line of flame along the bar's lower edge, which grows as the page is read;
 *   a word at the foot of the first screen ("Scroll"), with the pilot's dot, until the page is first moved;
 *   two round buttons at the bottom right of a page taller than its window: up to the top, down to the foot.
 *   At an end, the button with nowhere to go is dimmed (aria-disabled, not disabled: the keyboard keeps its place).
 *
 * All three answer the visitor's own scrolling. Nothing here moves by itself, and nothing is kept: the page's
 * root is told how far (--read) and where (data-scrolled, data-tall), and the stylesheet does the rest.
 */
export default function Scroll({ words }: { words: { cue: string; top: string; foot: string } }) {
  const path = usePathname();
  const [end, setEnd] = useState<"top" | "foot" | null>("top");

  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const most = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--read", most > 0 ? Math.min(1, y / most).toFixed(4) : "0");
      root.toggleAttribute("data-tall", most > 120);
      root.toggleAttribute("data-scrolled", y > 32);
      setEnd(y < 4 ? "top" : y > most - 4 ? "foot" : null);
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    /* A page grows as its pictures arrive: look again when it does. */
    const watch = new ResizeObserver(ask);
    watch.observe(document.body);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [path]);

  const go = (to: "top" | "foot") => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.heat === "low";
    window.scrollTo({ top: to === "top" ? 0 : document.documentElement.scrollHeight, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <>
      <p className="scroll-cue" aria-hidden="true">
        <span className="here-dot" /> {words.cue}
        <svg viewBox="0 0 20 14" className="scroll-cue-mark">
          <path d="M3 3 L10 10 L17 3" />
        </svg>
      </p>
      <div className="to-ends">
        <button type="button" className="to-top" aria-label={words.top} title={words.top} aria-disabled={end === "top"} onClick={() => go("top")}>
          <Icon name="arrow-up" />
        </button>
        <button type="button" className="to-top to-foot" aria-label={words.foot} title={words.foot} aria-disabled={end === "foot"} onClick={() => go("foot")}>
          <Icon name="arrow-up" />
        </button>
      </div>
    </>
  );
}
