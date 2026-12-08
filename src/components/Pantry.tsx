import Link from "next/link";
import AsItWas from "@/components/AsItWas";
import Line from "@/components/Line";
import { MapLink } from "@/components/RoomHead";
import { pantry } from "@/data/pantry";
import { room, rooms } from "@/data/rooms";
import { site } from "@/data/site";

/*
 * The pantry. A wrong address lands here, and so does anyone who presses
 * "Lost?" on the plan. Every room is a jar on the shelf, one step away. A second shelf holds the house as it
 * was: every earlier version, each still as it was on its day.
 */
export default function Pantry() {
  return (
    <>
      <header className="room-head frame">
        <div>
          <h1>{pantry.title}</h1>
          <p className="lead" style={{ fontSize: "1.25rem", maxWidth: "32rem" }}>
            {pantry.lede}
          </p>
          <p className="actions">
            <Link href={pantry.back.href} className="button">
              {pantry.back.label}
            </Link>
          </p>
        </div>
        <MapLink id="pantry" name={room("pantry").name} />
      </header>

      <section className="band frame">
        <h2>{pantry.shelf}</h2>
        <div className="jars">
          {rooms
            .filter((r) => r.id !== "pantry")
            .map((r) =>
              r.href ? (
                <Link key={r.id} href={r.href} className={`jar${r.kept ? " is-kept" : ""}`}>
                  <span className="jar-name">{r.name}</span>
                  <span className="jar-line">{r.line}</span>
                </Link>
              ) : (
                <span key={r.id} className="jar is-kept">
                  <span className="jar-name">{r.name}</span>
                  <span className="jar-line">
                    {site.ui.kept}. {r.line}
                  </span>
                </span>
              ),
            )}
        </div>
      </section>

      <AsItWas />

      <section className="band frame">
        <h2>{pantry.takeTitle}</h2>
        <Line s={pantry.take} size="big" />
      </section>
    </>
  );
}
