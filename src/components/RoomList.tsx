import Link from "next/link";
import { rooms, type RoomId } from "@/data/rooms";
import { site } from "@/data/site";

/*
 * The rooms as a plain list: each a door to press. It sits under the plan in
 * the window that opens from "Rooms", and at the foot of the front door. It is
 * also the way a screen reader is given the rooms.
 */
export default function RoomList({ here }: { here: RoomId | null }) {
  return (
    <ul className="room-list">
      {rooms.map((r) => {
        const inner = (
          <>
            <span className="room-list-name">{r.name}</span>
            <span className="room-list-line">
              {r.kept ? <b>{site.ui.kept}. </b> : null}
              {r.line}
            </span>
          </>
        );
        return (
          <li key={r.id} className={r.kept ? "is-kept" : undefined}>
            {r.href ? (
              <Link href={r.href} aria-current={here === r.id ? "page" : undefined}>
                {inner}
              </Link>
            ) : (
              <span className="room-list-still">{inner}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
