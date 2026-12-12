"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

/*
 * For any card or menu that can scroll. It is put last inside the part that scrolls, and stays at that part's
 * foot. While there is more below and nothing has been scrolled, it says so ("More below"), since not everyone
 * knows a card can scroll. Once the card has been scrolled, it is a round button that goes back to the card's
 * top. A card that fits shows neither.
 *
 * `within` names the part that scrolls, as a selector for the nearest one above; without it, the dialog itself.
 */
export default function CardTop({ within, more, top }: { within?: string; more: string; top: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"fits" | "more" | "scrolled">("fits");

  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>(within ?? "dialog");
    if (!box) return;
    const look = () => {
      const can = box.scrollHeight - box.clientHeight > 24;
      setState(!can ? "fits" : box.scrollTop > 24 ? "scrolled" : "more");
    };
    look();
    box.addEventListener("scroll", look, { passive: true });
    /* A card has no size until it is opened: this sees it open, and sees it change. */
    const watch = new ResizeObserver(look);
    watch.observe(box);
    return () => {
      box.removeEventListener("scroll", look);
      watch.disconnect();
    };
  }, [within]);

  const up = () => {
    const box = ref.current?.closest<HTMLElement>(within ?? "dialog");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.heat === "low";
    box?.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div ref={ref} className="card-top" data-state={state}>
      {state === "more" ? (
        <span className="card-more" aria-hidden="true">
          <span className="here-dot" /> {more}
        </span>
      ) : null}
      {state === "scrolled" ? (
        <button type="button" className="to-top to-top-card" aria-label={top} title={top} onClick={up}>
          <Icon name="arrow-up" />
        </button>
      ) : null}
    </div>
  );
}
