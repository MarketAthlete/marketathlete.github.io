import Link from "next/link";
import { RoomList } from "@/components/Bar";
import Line from "@/components/Line";
import Plan from "@/components/Plan";
import { UploadCard } from "@/components/Uploads";
import { home } from "@/data/home";
import { site } from "@/data/site";
import { uploads } from "@/data/uploads";

/* The front door: the name, the three words, and the plan of the house. */
export default function FrontDoor() {
  return (
    <>
      <div className="door frame">
        <div>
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
        </div>
        <div>
          <Plan here="door" uid="door" draw />
          <p className="note">{site.ui.planHelp}</p>
        </div>
      </div>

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
        <RoomList here="door" plan={false} />
      </section>
    </>
  );
}
