"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

/*
 * For any card or menu that can scroll. It is put last inside the part that scrolls, and stays at that part's
 * foot. While there is more below and nothing has been scrolled, it says so ("More below"), since not everyone
 * knows a card can scroll. Once the card has been scrolled, it is a round button that goes back to the card's
 * top. A card that fits shows neither.
 *
 * With `foot` (the cookie's card, whose list is long) there are two round buttons in place of the note, for as long as
 * the card scrolls: up to its top and down to its foot, the one with nowhere to go dimmed. They are the rule every home's cookie keeps
 * (my-template patterns/the-cookie, 1.2).
 *
 * `within` names the part that scrolls, as a selector for the nearest one above; without it, the dialog itself.
 */
export default function CardTop({ within, more, top, foot }: { within?: string; more: string; top: string; foot?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"fits" | "more" | "scrolled">("fits");
  const [end, setEnd] = useState<"top" | "foot" | null>("top");

  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>(within ?? "dialog");
    if (!box) return;
    const look = () => {
      const most = box.scrollHeight - box.clientHeight;
      const can = most > 24;
      setEnd(box.scrollTop < 4 ? "top" : box.scrollTop > most - 4 ? "foot" : null);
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

  const go = (to: "top" | "foot") => {
    const box = ref.current?.closest<HTMLElement>(within ?? "dialog");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.heat === "low";
    box?.scrollTo({ top: to === "top" ? 0 : box.scrollHeight, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div ref={ref} className="card-top" data-state={state}>
      {!foot && state === "more" ? (
        <span className="card-more" aria-hidden="true">
          <span className="here-dot" /> {more}
        </span>
      ) : null}
      {foot && state !== "fits" ? (
        <span className="card-ends">
          <button type="button" className="to-top to-top-card" aria-label={top} title={top} aria-disabled={end === "top"} onClick={() => go("top")}>
            <Icon name="arrow-up" />
          </button>
          <button type="button" className="to-top to-top-card to-foot" aria-label={foot} title={foot} aria-disabled={end === "foot"} onClick={() => go("foot")}>
            <Icon name="arrow-up" />
          </button>
        </span>
      ) : null}
      {!foot && state === "scrolled" ? (
        <button type="button" className="to-top to-top-card" aria-label={top} title={top} onClick={() => go("top")}>
          <Icon name="arrow-up" />
        </button>
      ) : null}
    </div>
  );
}
