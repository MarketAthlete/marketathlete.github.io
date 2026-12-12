"use client";

import { useEffect, useId, useRef } from "react";
import { usePathname } from "next/navigation";
import { rooms, type RoomId } from "@/data/rooms";
import { site } from "@/data/site";
import CardTop from "./CardTop";
import Icon from "./Icon";
import Plan from "./Plan";
import RoomList from "./RoomList";

/*
 * The plan, popped out over the page: the same chalk plan the front door
 * draws, large, with "You are here" in the room this page is. It opens from
 * "Rooms" in the bar, and from anything marked `data-plan` (the small plan at
 * the top of every room, and the corner of the walk). Without JavaScript,
 * those are plain links to the plan on the front door.
 *
 * On a tall, narrow screen the plan stands on its side, so it fills the hand.
 * Under it, the rooms again as a plain list.
 */

/** The room this address is, or the pantry for an address that is not a room. */
function roomAt(path: string): RoomId {
  const clean = path.replace(/\/+$/, "") || "/";
  const found = rooms.find((r) => r.href && (r.href.replace(/\/+$/, "") || "/") === clean);
  return found ? found.id : "pantry";
}

export default function PlanWindow() {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const here = roomAt(usePathname() ?? "/");

  useEffect(() => {
    const open = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest || !t.closest("[data-plan]") || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      ref.current?.showModal();
    };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);

  return (
    <>
      <button type="button" className="bar-button bar-rooms" onClick={() => ref.current?.showModal()}>
        <Icon name="door" />
        <span>{site.ui.rooms}</span>
      </button>
      <dialog
        ref={ref}
        className="window plan-window"
        aria-labelledby={id}
        onClick={(e) => {
          const t = e.target as HTMLElement;
          if (t === ref.current || t.closest("a")) ref.current?.close();
        }}
      >
        <div className="window-inner">
          <div className="window-head">
            <h2 id={id}>{site.ui.roomsTitle}</h2>
            <button type="button" className="quiet" onClick={() => ref.current?.close()}>
              {site.ui.close}
            </button>
          </div>
          <div className="plan-window-plan">
            <Plan here={here} uid="window" />
            <Plan here={here} uid="window-turned" turn />
          </div>
          <p className="note plan-window-help">{site.ui.planHelp}</p>
          <RoomList here={here} />
          <CardTop more={site.ui.moreBelow} top={site.ui.toTopOfCard} />
        </div>
      </dialog>
    </>
  );
}
