import Cite from "@/components/Cite";
import Kept from "@/components/Kept";
import Line from "@/components/Line";
import RoomHead from "@/components/RoomHead";
import { coaching } from "@/data/coaching";
import { site } from "@/data/site";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("coaching");

/* The coach's corner. */
export default function CoachsCorner() {
  const { lab, beside, mind } = coaching;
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
        <div className="set" style={{ maxWidth: "44rem", marginTop: "1.25rem" }}>
          <h3>{lab.title}</h3>
          <p>{lab.text}</p>
          <Line s={lab.said} size="small" />
          <p>
            <a href={lab.link.href} rel="noopener noreferrer" className="link">
              {lab.link.label}
            </a>
          </p>
          <p className="note">{lab.note}</p>
        </div>
      </section>

      <section className="band frame">
        <h2>{beside.title}</h2>
        <p className="lead">{beside.lead}</p>
        <div className="sets">
          {beside.people.map((p) => (
            <div className="set" key={p.name}>
              <h3>{p.name}</h3>
              <p className="what">{p.what}</p>
              <p>
                {p.links.map((l, i) => (
                  <span key={l.href}>
                    {i ? ". " : ""}
                    <a href={l.href} rel="noopener noreferrer" className="link">
                      {l.label}
                    </a>
                  </span>
                ))}
              </p>
              <Line s={p.said} size="small" />
            </div>
          ))}
        </div>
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
