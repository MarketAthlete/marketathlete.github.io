"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

/*
 * The small button at the end of the strip. It shows only while the strip is wider than the screen and has more
 * to its right, and it moves the strip along. Anyone can also move the strip sideways by hand.
 */
export default function SillMore({ label }: { label: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const strip = ref.current?.parentElement?.querySelector<HTMLElement>(".sill-inner");
    if (!strip) return;
    const look = () => setMore(strip.scrollWidth - strip.clientWidth - strip.scrollLeft > 8);
    look();
    strip.addEventListener("scroll", look, { passive: true });
    const watch = new ResizeObserver(look);
    watch.observe(strip);
    return () => {
      strip.removeEventListener("scroll", look);
      watch.disconnect();
    };
  }, []);

  const along = () => {
    const strip = ref.current?.parentElement?.querySelector<HTMLElement>(".sill-inner");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.heat === "low";
    strip?.scrollBy({ left: strip.clientWidth * 0.6, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <button ref={ref} type="button" className="sill-more" hidden={!more} aria-label={label} title={label} onClick={along}>
      <Icon name="chevron-right" />
    </button>
  );
}
