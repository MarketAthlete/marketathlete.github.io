import type { ReactNode } from "react";
import { room, type RoomId } from "@/data/rooms";
import { site } from "@/data/site";
import Plan from "./Plan";

/* The top of every room: its name, wide; what is in it; and the plan, small, with "You are here". */
export default function RoomHead({ id, children }: { id: RoomId; children?: ReactNode }) {
  const r = room(id);
  return (
    <header className="room-head frame">
      <div className="room-head-words">
        <h1>{r.name}</h1>
        {children}
      </div>
      <nav className="room-map" aria-label={site.ui.planTitle}>
        <Plan here={id} size="mini" uid={`mini-${id}`} />
        <p className="room-map-note">
          <span className="here-dot" aria-hidden="true" /> {site.ui.youAreHere}: {r.name.replace(/^The /, "the ")}
        </p>
      </nav>
    </header>
  );
}
