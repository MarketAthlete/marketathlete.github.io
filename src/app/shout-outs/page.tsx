import Link from "next/link";
import Beside from "@/components/Beside";
import Kept from "@/components/Kept";
import Leave from "@/components/Leave";
import RoomHead from "@/components/RoomHead";
import { shoutouts } from "@/data/shoutouts";
import { site } from "@/data/site";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("shoutouts");

/*
 * Shout-outs: the hall off the table, with frames on its wall. It is kept for Erkan, to use as Erkan likes: the
 * frames hang empty until Erkan names someone (src/data/shoutouts.ts). The two people Erkan works beside are in
 * the coach's corner, and this room points there.
 */
export default function ShoutOuts() {
  return (
    <>
      <RoomHead id="shoutouts">
        <p className="lead" style={{ fontSize: "1.375rem", maxWidth: "32rem" }}>
          {shoutouts.lede}
        </p>
      </RoomHead>

      <section className="band frame">
        <Kept>{shoutouts.kept}</Kept>
      </section>

      {shoutouts.people.length ? (
        <section className="band frame">
          <Leave words={site.leave}>
            <div className="besides">
              {shoutouts.people.map((p) => (
                <Beside key={p.id} p={p} />
              ))}
            </div>
          </Leave>
        </section>
      ) : null}

      <section className="band frame">
        <p className="lead">{shoutouts.elsewhere.text}</p>
        <p className="actions" style={{ marginTop: "0.75rem" }}>
          <Link href={shoutouts.elsewhere.link.href} className="link">
            {shoutouts.elsewhere.link.label}
          </Link>
        </p>
      </section>
    </>
  );
}
