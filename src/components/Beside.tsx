import type { Friend, ReadOn } from "@/data/shoutouts";
import { site } from "@/data/site";
import { at } from "@/util/base";
import { longDate } from "@/util/dates";
import Line from "./Line";

/*
 * One person Erkan works beside, set apart the way a room is: a small still of that person's own page (linked to
 * it), the name, what the person runs, how Erkan's own pages join the two of them, one line from the person's own
 * page, the person's links, and the lines of Erkan's that say so.
 *
 * Every link leads out of the house and is marked `data-leave`, so a page that wraps this in <Leave> shows the
 * card on the way out first.
 */

/* Where a thing was read, and when: the way the house cites. */
function Read({ r }: { r: ReadOn }) {
  return (
    <span className="cite">
      <a href={r.href} rel="noopener noreferrer" data-leave={r.where}>
        {r.where}
      </a>
      . <span className="cite-read">{`${site.ui.read} ${longDate(r.readOn)}`}</span>
    </span>
  );
}

export default function Beside({ p }: { p: Friend }) {
  return (
    <article className={`set beside${p.still ? " has-still" : ""}`} id={p.id}>
      {p.still ? (
        <figure className="beside-still">
          <a href={p.still.href} rel="noopener noreferrer" data-leave={p.links[0]?.label ?? p.still.where}>
            {/* A plain picture: this site's own copy of a still of that person's page. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={at(p.still.src)} alt={p.still.alt} width={p.still.width} height={p.still.height} loading="lazy" decoding="async" />
          </a>
          <figcaption className="note">
            {p.still.caption} <Read r={p.still} />
          </figcaption>
        </figure>
      ) : null}
      <div className="beside-words">
        <h3>{p.name}</h3>
        <p className="what">{p.what}</p>
        {p.beside.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {/* One line from that person's own page, word for word, with the page and the day it was read. */}
        <figure className="line line-small">
          <blockquote>
            <p>“{p.own.text}”</p>
          </blockquote>
          <figcaption>
            <span className="line-who">{p.name}</span>, <Read r={p.own} />
          </figcaption>
        </figure>
        <ul className="beside-links">
          {p.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} rel="noopener noreferrer" className="link" data-leave={l.label}>
                {l.label}
              </a>
              {l.from ? (
                <span className="beside-from">
                  {" "}
                  listed on <Read r={l.from} />
                </span>
              ) : null}
              {/* An address the friend who looks after this house gave, said so plainly. */}
              {l.given ? <span className="beside-from">{`, the address given by ${l.given.by}, ${longDate(l.given.on)}`}</span> : null}
            </li>
          ))}
        </ul>
        {p.note ? <p className="note">{p.note}</p> : null}
        {p.said.map((s) => (
          <Line key={s.text} s={s} size="small" />
        ))}
      </div>
    </article>
  );
}
