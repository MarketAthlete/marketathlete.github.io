import Kept from "@/components/Kept";
import Leave from "@/components/Leave";
import Line from "@/components/Line";
import RoomHead from "@/components/RoomHead";
import { shoutouts } from "@/data/shoutouts";
import { site } from "@/data/site";
import { longDate } from "@/util/dates";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("shoutouts");

/*
 * Shout-outs: the hall off the table, with a frame on its wall for each person Erkan works beside. Every link
 * here leads out of the house, so each opens the card on the way out first (see Leave.tsx).
 */
export default function ShoutOuts() {
  return (
    <>
      <RoomHead id="shoutouts">
        <p className="lead" style={{ fontSize: "1.375rem", maxWidth: "32rem" }}>
          {shoutouts.lede}
        </p>
        <Line s={shoutouts.said} size="small" />
      </RoomHead>

      <section className="band frame">
        <h2>{shoutouts.peopleTitle}</h2>
        <Leave words={site.leave}>
          <div className="sets shouts">
            {shoutouts.people.map((p) => (
              <article className="set shout" key={p.id} id={p.id}>
                <h3>{p.name}</h3>
                <p className="what">{p.what}</p>
                <p>{p.beside}</p>
                {/* One line from that person's own page, word for word, with the page and the day it was read. */}
                <figure className="line line-small">
                  <blockquote>
                    <p>“{p.own.text}”</p>
                  </blockquote>
                  <figcaption>
                    <span className="line-who">{p.name}</span>,{" "}
                    <span className="cite">
                      <a href={p.own.href} rel="noopener noreferrer" data-leave={p.own.where}>
                        {p.own.where}
                      </a>
                      . <span className="cite-read">{`${site.ui.read} ${longDate(p.own.readOn)}`}</span>
                    </span>
                  </figcaption>
                </figure>
                <ul className="shout-links">
                  {p.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} rel="noopener noreferrer" className="link" data-leave={l.label}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <Line s={p.said} size="small" />
              </article>
            ))}
          </div>
        </Leave>
        <p className="note" style={{ marginTop: "1.25rem" }}>
          {shoutouts.note}
        </p>
      </section>

      <section className="band frame">
        <Kept>{shoutouts.kept}</Kept>
      </section>
    </>
  );
}
