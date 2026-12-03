import Kept from "@/components/Kept";
import RoomHead from "@/components/RoomHead";
import { story } from "@/data/story";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("story");

/* The story: the record is here, and the telling is kept for Erkan. */
export default function TheStory() {
  return (
    <>
      <RoomHead id="story">
        <p className="lead" style={{ fontSize: "1.375rem", maxWidth: "30rem" }}>
          {story.lede}
        </p>
      </RoomHead>

      <section className="band frame">
        <div className="pictures">
          {[story.portrait, story.mark].map((p) => (
            <figure key={p.src}>
              {/* A plain picture: a static site has no image server, and the file is this house's own. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.alt} width={400} height={400} loading="lazy" decoding="async" />
              <figcaption className="note">
                <a href={p.href} rel="noopener noreferrer" className="link">
                  {p.credit}
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="band frame">
        <h2>{story.recordTitle}</h2>
        <ol className="record">
          {story.record.map((r) => (
            <li key={r.when}>
              <span className="when">{r.when}</span>
              <span>{r.what}</span>
            </li>
          ))}
        </ol>
        <p className="note" style={{ marginTop: "0.8rem" }}>
          {story.recordNote}
        </p>
      </section>

      <section className="band frame">
        <div className="stack">
          {story.kept.map((k) => (
            <Kept key={k}>{k}</Kept>
          ))}
        </div>
      </section>

      <section className="band frame" id="spare">
        <h2>{story.spareTitle}</h2>
        <Kept>{story.spare}</Kept>
      </section>
    </>
  );
}
