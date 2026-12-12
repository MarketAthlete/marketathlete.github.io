import Beside from "@/components/Beside";
import Cite from "@/components/Cite";
import Kept from "@/components/Kept";
import Leave from "@/components/Leave";
import Line from "@/components/Line";
import RoomHead from "@/components/RoomHead";
import { coaching } from "@/data/coaching";
import { site } from "@/data/site";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("coaching");

/* The coach's corner. */
export default function CoachsCorner() {
  const { beside, mind } = coaching;
  const cut = coaching.lede.text.indexOf(". ") + 1;
  const first = coaching.lede.text.slice(0, cut);
  const rest = coaching.lede.text.slice(cut + 1);
  return (
    <>
      <RoomHead id="coaching">
        {/* One line of Erkan's, word for word: its first sentence set large, the rest to read. */}
        <figure className="line believe">
          <blockquote>
            <p className="believe-first">“{first}</p>
            <p className="believe-rest">{rest}”</p>
          </blockquote>
          <figcaption>
            <span className="line-who">{site.person}</span>, <Cite s={coaching.lede} />
          </figcaption>
        </figure>
      </RoomHead>

      <section className="band frame">
        <h2>{coaching.three}</h2>
        <div className="prose">
          {coaching.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      {/* One place for each person. Every link leads out of the house, past the card on the way out. */}
      <section className="band frame" id="beside">
        <h2>{beside.title}</h2>
        <p className="lead">{beside.lead}</p>
        <Leave words={site.leave}>
          <div className="besides">
            {beside.people.map((p) => (
              <Beside key={p.id} p={p} />
            ))}
          </div>
        </Leave>
        <p className="note" style={{ marginTop: "1.25rem" }}>
          {beside.note}
        </p>
      </section>

      <section className="band frame">
        <h2>{mind.title}</h2>
        <div className="stack">
          {mind.lines.map((s) => (
            <Line key={s.text} s={s} />
          ))}
        </div>
      </section>

      <section className="band frame">
        <Kept>{coaching.kept}</Kept>
      </section>
    </>
  );
}
