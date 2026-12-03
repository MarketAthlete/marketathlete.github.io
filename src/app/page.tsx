import Link from "next/link";
import Line from "@/components/Line";
import Plan from "@/components/Plan";
import RoomList from "@/components/RoomList";
import { UploadCard } from "@/components/Uploads";
import Walk from "@/components/Walk";
import { home } from "@/data/home";
import { room } from "@/data/rooms";
import { site } from "@/data/site";
import { uploads } from "@/data/uploads";
import { route } from "@/plan/geometry";

/*
 * The front door: the name, the three words, and the house.
 *
 * Where the device can, the plan stands up as a house and scrolling walks
 * through it, one room at a time: each room in the list below is a stop on
 * the way. Everywhere else (Low heat, less motion, no 3D) the plan stays as
 * it is drawn, and the list of stops is not shown, since the plan and the
 * list of every room further down already hold the same doors.
 */
export default function FrontDoor() {
  return (
    <>
      <section className="walk frame" id="house">
        <div className="walk-door">
          <p className="door-whose">{home.kicker}</p>
          <h1 className="door-name">
            {site.name}
            <sup className="door-mark">{site.mark}</sup>
          </h1>
          <p className="door-three">{site.tagline}</p>
          <Line s={home.lede} size="small" />
          <div className="prose">
            {home.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="actions">
            <Link href={home.comeIn.href} className="button">
              {home.comeIn.label}
            </Link>
            <a href={home.seeRooms.href} className="link">
              {home.seeRooms.label}
            </a>
          </p>
          <p className="walk-hint">{site.ui.walkHint}</p>
        </div>

        <Walk>
          <Plan here="door" uid="door" draw />
          <Plan here="door" uid="door-turned" draw turn />
          <p className="note">{site.ui.planHelp}</p>
        </Walk>

        <ol className="walk-stops" aria-label={site.ui.walkTitle}>
          {route.slice(1).map((id) => {
            const r = room(id);
            return (
              <li key={id} className={`walk-stop${r.kept ? " is-kept" : ""}`} data-room={id}>
                <div className="walk-card">
                  <h2>{r.name}</h2>
                  <p className="walk-line">
                    {r.kept ? <b>{site.ui.kept}. </b> : null}
                    {r.line}
                  </p>
                  {r.href ? (
                    <Link href={r.href} className="button" aria-label={`${site.ui.goIn}: ${r.name}`}>
                      {site.ui.goIn}
                    </Link>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="band frame">
        <h2>{home.linesTitle}</h2>
        <div className="stack">
          {home.lines.map((s) => (
            <Line key={s.text} s={s} size="big" />
          ))}
        </div>
      </section>

      <section className="band frame">
        <h2>{home.latestTitle}</h2>
        <p className="note">{home.latestNote}</p>
        <div className="uploads">
          {uploads.slice(0, 3).map((u) => (
            <UploadCard key={u.id} u={u} />
          ))}
        </div>
        <p className="actions">
          <Link href={home.latestMore.href} className="link">
            {home.latestMore.label}
          </Link>
        </p>
      </section>

      <section className="band frame" id="rooms">
        <h2>{home.roomsTitle}</h2>
        <RoomList here="door" />
      </section>
    </>
  );
}
