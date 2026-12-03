import type { ReactNode } from "react";
import { room, type RoomId } from "@/data/rooms";
import { site } from "@/data/site";
import Plan from "./Plan";

/*
 * The top of every room: its name, wide; what is in it; and the plan, small,
 * with "You are here". The small plan is one button: it opens the whole plan
 * over the page (see PlanWindow). Without JavaScript it is a link to the plan
 * on the front door.
 */
export default function RoomHead({ id, children }: { id: RoomId; children?: ReactNode }) {
  const r = room(id);
  return (
    <header className="room-head frame">
      <div className="room-head-words">
        <h1>{r.name}</h1>
        {children}
      </div>
      <MapLink id={id} name={r.name} />
    </header>
  );
}

/* The small plan that opens the large one. */
export function MapLink({ id, name }: { id: RoomId; name: string }) {
  const where = `${site.ui.youAreHere}: ${name.replace(/^The /, "the ")}`;
  return (
    /* A plain link on purpose: with JavaScript, pressing it opens the plan over this page and goes nowhere. */
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a className="room-map" href="/#house" data-plan="" aria-label={`${site.ui.openPlan}. ${where}`}>
      <Plan here={id} size="mini" uid={`mini-${id}`} still />
      <span className="room-map-note" aria-hidden="true">
        <span className="here-dot" /> {where}
      </span>
      <span className="room-map-open" aria-hidden="true">
        {site.ui.openPlan}
      </span>
    </a>
  );
}
