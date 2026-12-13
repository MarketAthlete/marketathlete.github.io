"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Icon from "./Icon";

/*
 * The strip at the foot of the screen, and the two small buttons at its ends. Where the strip is wider than the
 * screen it moves sideways, and each button shows only while there is more of the strip on its side: the left one
 * once the strip has been moved along (by the right-hand button, a finger, the wheel, or the keyboard), the right one
 * until its end is in view. Each moves the strip that way. They sit on the page's own ground, with a short fade
 * into the strip, so a word cut off there reads as "more". Smooth only where motion is allowed; at Low heat and for
 * a visitor who asks for less motion the strip simply moves. A button that runs out of room hands the focus on, so
 * the keyboard never loses its place.
 */
export default function SillStrip({ more, back, children }: { more: string; back: string; children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLButtonElement>(null);
  const right = useRef<HTMLButtonElement>(null);
  const [ends, setEnds] = useState({ l: false, r: false });

  useEffect(() => {
    const s = strip.current;
    if (!s) return;
    let frame = 0;
    const look = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = s.scrollWidth - s.clientWidth;
        const x = Math.abs(s.scrollLeft);
        const l = max > 2 && x > 2;
        const r = max > 2 && x < max - 2;
        setEnds((was) => (was.l === l && was.r === r ? was : { l, r }));
      });
    };
    look();
    s.addEventListener("scroll", look, { passive: true });
    window.addEventListener("resize", look);
    const watch = new ResizeObserver(look);
    watch.observe(s);
    document.fonts?.ready.then(look).catch(() => {});
    return () => {
      cancelAnimationFrame(frame);
      s.removeEventListener("scroll", look);
      window.removeEventListener("resize", look);
      watch.disconnect();
    };
  }, []);

  /* A button that has just run out of room hands the focus to the other one, or else to the strip's own end. */
  useEffect(() => {
    const had = document.activeElement;
    if ((had === left.current && !ends.l) || (had === right.current && !ends.r)) {
      const other = had === left.current ? right.current : left.current;
      if (other && (had === left.current ? ends.r : ends.l)) other.focus();
      else {
        const doors = strip.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [];
        doors[had === left.current ? 0 : doors.length - 1]?.focus();
      }
    }
  }, [ends]);

  const along = (dir: 1 | -1) => {
    const s = strip.current;
    if (!s) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.heat === "low";
    s.scrollBy({ left: dir * Math.max(80, s.clientWidth * 0.6), behavior: calm ? "auto" : "smooth" });
  };

  return (
    <>
      <button ref={left} type="button" className="sill-more sill-more-l" hidden={!ends.l} aria-label={back} title={back} onClick={() => along(-1)}>
        <Icon name="chevron-left" />
      </button>
      <div ref={strip} className="sill-inner">
        {children}
      </div>
      <button ref={right} type="button" className="sill-more sill-more-r" hidden={!ends.r} aria-label={more} title={more} onClick={() => along(1)}>
        <Icon name="chevron-right" />
      </button>
    </>
  );
}
