import Link from "next/link";
import ChalkChart from "@/components/ChalkChart";
import DeskDrawing from "@/components/DeskDrawing";
import Fire from "@/components/Fire";
import Icon from "@/components/Icon";
import Leave from "@/components/Leave";
import Line from "@/components/Line";
import { MapLink } from "@/components/RoomHead";
import SessionClock from "@/components/SessionClock";
import { TapeRow } from "@/components/Uploads";
import { coaching } from "@/data/coaching";
import { desk } from "@/data/desk";
import { room } from "@/data/rooms";
import { site } from "@/data/site";
import { uploads } from "@/data/uploads";
import { longDate } from "@/util/dates";
import { roomMeta } from "@/util/meta";
import { at } from "@/util/base";

export const metadata = roomMeta("desk");

/*
 * The desk: the trading room.
 *
 * It opens on the desk itself. Where a device can show it, the desk is built in 3D and lit, and scrolling brings
 * the view up to it, stop by stop; each stop is ordinary page content with a door further down this room.
 * Everywhere else (Low heat, less motion, saving data, no 3D) the same desk is a drawing in chalk and the stops
 * are not shown, since the room below holds the same doors.
 */
export default function Desk() {
  const streams = uploads.filter((u) => u.kind === "stream");
  const count = (k: string) => uploads.filter((u) => u.kind === k).length;
  const years = [...new Set(uploads.map((u) => u.date.slice(0, 4)))].sort().reverse();
  const perYear = years.map((y) => ({ y, n: uploads.filter((u) => u.date.startsWith(y)).length }));
  const most = Math.max(...perYear.map((p) => p.n));
  const first = streams[streams.length - 1];
  const latest = streams[0];
  const c = desk.clock;
  const r = room("desk");
  const scene = desk.scene;

  return (
    <>
      <section className="scene frame">
        <header className="scene-head">
          <h1>{r.name}</h1>
          <Line s={desk.lede} />
          <div className="prose">
            {desk.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="note scene-note">{scene.note}</p>
          <p className="scene-hint">{scene.hint}</p>
        </header>

        <MapLink id="desk" name={r.name} />

        <Fire kind="desk" name={r.name}>
          <DeskDrawing
            label={`${scene.title}. ${scene.note}`}
            names={{ screens: scene.stops[0].name, live: scene.stops[1].name, clock: scene.stops[2].name }}
          />
        </Fire>

        <ol className="scene-stops" aria-label={scene.title}>
          {scene.stops.map((s) => (
            <li key={s.id} className="scene-stop">
              <div className="scene-card">
                <h2>{s.name}</h2>
                <p className="scene-line">{s.line}</p>
                {/* A plain link on purpose: the last one opens the plan over this page (see PlanWindow). */}
                <a className="link" href={s.link.href.startsWith("/") ? at(s.link.href) : s.link.href} {...("plan" in s.link ? { "data-plan": "" } : {})}>
                  {s.link.label}
                </a>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="band frame" id="clock">
        <h2>{c.title}</h2>
        <p className="lead">{c.lead}</p>
        <SessionClock
          sessions={c.sessions}
          words={{ now: c.now, open: c.open, closed: c.closed, opensIn: c.opensIn, closesIn: c.closesIn, keyTitle: c.keyTitle, onNewYork: c.onNewYork }}
        />
        {/* The risk line stays beside anything about trading. */}
        <div className="clock-notes">
          <p className="note">{c.note}</p>
          <p className="note">{site.risk}</p>
        </div>

        {/* Where each hour comes from: the plain table of the rings, for every reader and for a screen reader. */}
        <h3 className="clock-sources-title" id="clock-sources">
          {c.sources.title}
        </h3>
        <p className="clock-sources-lead">{c.sources.lead}</p>
        <div className="clock-sources-wrap">
          <table className="clock-sources" aria-labelledby="clock-sources">
            <thead>
              <tr>
                <th scope="col">{c.sources.head.session}</th>
                <th scope="col">{c.sources.head.hours}</th>
                <th scope="col">{c.sources.head.page}</th>
              </tr>
            </thead>
            <tbody>
              {c.sessions.map((s) => (
                <tr key={s.id} className={`band-${s.group} ring-${s.id}`}>
                  <th scope="row">
                    <span className="clock-swatch" aria-hidden="true">
                      {s.parts.map((p, k) => (
                        <i key={`${p.from}-${k}`} className={`part-${k}`} />
                      ))}
                    </span>
                    {s.name}
                    <span className="note">{s.what}</span>
                  </th>
                  <td>
                    {s.hours}
                    <span className="note">{s.zoneName}</span>
                    {"note" in s && s.note ? <span className="note">{s.note}</span> : null}
                  </td>
                  <td>
                    <q>{s.says}</q>
                    <span className="cite">
                      <a href={s.page.href} rel="noopener noreferrer">
                        {s.page.label}
                      </a>
                      . <span className="cite-read">{`${site.ui.read} ${longDate(c.sources.readOn)}`}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note clock-sources-split">{c.sources.split}</p>
      </section>

      <section className="band frame" id="watch">
        <h2>{desk.watch.title}</h2>
        <div className="sets">
          {/* An entry here by the friend's word shows while `shown` is true (src/data/desk.ts says how it is taken out). */}
          {desk.watch.ways
            .filter((w) => !w.decided || w.decided.shown)
            .map((w) => (
              <div className="set" key={w.name}>
                <h3>{w.name}</h3>
                <p>{w.text}</p>
                <a href={w.link.href} rel="noopener noreferrer" className="link">
                  {w.link.label}
                </a>
                {w.also ? (
                  <a href={w.also.href} rel="noopener noreferrer" className="link">
                    {w.also.label}
                  </a>
                ) : null}
                {/* One line from that place's own page, word for word, with the page and the day it was read. */}
                {w.page ? (
                  <figure className="line line-small">
                    <blockquote>
                      <p>“{w.page.text}”</p>
                    </blockquote>
                    <figcaption>
                      <span className="cite">
                        <a href={w.page.href} rel="noopener noreferrer">
                          {w.page.where}
                        </a>
                        {w.page.when ? `, ${longDate(w.page.when)}` : ""}. <span className="cite-read">{`${site.ui.read} ${longDate(w.page.readOn)}`}</span>
                      </span>
                    </figcaption>
                  </figure>
                ) : null}
                {w.lines?.map((l) => (
                  <Line key={l.text} s={l} size="small" />
                ))}
              </div>
            ))}
        </div>
        <div className="stack" style={{ marginTop: "2rem" }}>
          <Line s={desk.watch.sevenDays} />
        </div>
      </section>

      {/* The two people Erkan works beside, small. Each link leads out of the house, past the card on the way out. */}
      <section className="band frame shouts-small" id="beside" aria-labelledby="desk-beside">
        <h2 id="desk-beside">{coaching.beside.title}</h2>
        <p className="lead">{coaching.beside.small.lead}</p>
        <Leave words={site.leave}>
          <ul>
            {coaching.beside.people.map((p) => (
              <li key={p.id}>
                {/* The name is a door to that person's own place in the coach's corner. */}
                <Link href={`${coaching.beside.small.more.room}#${p.id}`} className="shouts-small-name">
                  {p.name}
                </Link>
                <span className="what">{p.what}</span>
                <a href={p.links[0].href} rel="noopener noreferrer" className="link" data-leave={p.links[0].label}>
                  {p.links[0].label}
                </a>
              </li>
            ))}
          </ul>
        </Leave>
        {/* The way on to the coach's corner, so that room is not passed by: the one filled door in this part of the room. */}
        <div className="shouts-small-more">
          <Link href={coaching.beside.small.more.href} className="button">
            <Icon name="door" />
            {coaching.beside.small.more.label}
          </Link>
          <p className="note">{coaching.beside.small.more.line}</p>
        </div>
      </section>

      <section className="band frame">
        <h2>{desk.record.title}</h2>
        <p className="lead">{desk.record.lead}</p>
        <dl className="counts">
          <div>
            <dd>{count("stream")}</dd>
            <dt>{desk.record.streams}</dt>
          </div>
          <div>
            <dd>{count("short")}</dd>
            <dt>{desk.record.shorts}</dt>
          </div>
          <div>
            <dd>{count("video")}</dd>
            <dt>{desk.record.videos}</dt>
          </div>
          <div>
            <dd>{longDate(first.date)}</dd>
            <dt>{desk.record.first}</dt>
          </div>
          <div>
            <dd>{longDate(latest.date)}</dd>
            <dt>{desk.record.latest}</dt>
          </div>
        </dl>
        <h3>{desk.record.byYear}</h3>
        <ul className="years" style={{ marginTop: "0.8rem" }}>
          {perYear.map((p) => (
            <li key={p.y}>
              <span>{p.y}</span>
              <i style={{ width: `${(p.n / most) * 100}%` }} />
              <span>{p.n}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="band frame">
        <h2>{desk.tape.title}</h2>
        <p className="lead">{desk.tape.lead}</p>
        <ul className="tape">
          {streams.slice(0, 12).map((u) => (
            <TapeRow key={u.id} u={u} />
          ))}
        </ul>
        <details className="more">
          <summary>{`${desk.tape.more} (${streams.length - 12})`}</summary>
          <ul className="tape">
            {streams.slice(12).map((u) => (
              <TapeRow key={u.id} u={u} />
            ))}
          </ul>
        </details>
      </section>

      <section className="band frame" id="words">
        <h2>{desk.words.title}</h2>
        <p className="lead">{desk.words.lead}</p>
        <div className="sets">
          {desk.words.list.map((w) => (
            <div className="set" key={w.word}>
              <h3>{w.word}</h3>
              <Line s={w.said} size="small" />
            </div>
          ))}
        </div>
      </section>

      <section className="band frame" id="figures">
        <h2>{desk.figures.title}</h2>
        <p className="lead">{desk.figures.lead}</p>
        <div className="stack">
          {desk.figures.list.map((s) => (
            <Line key={s.text} s={s} />
          ))}
        </div>
        <div className="set" style={{ marginTop: "2rem", maxWidth: "44rem" }}>
          <h3>{site.ui.risk}</h3>
          <p>{site.risk}</p>
          <Line s={desk.figures.own} size="small" />
        </div>
      </section>

      <section className="band frame">
        <h2>{desk.chart.title}</h2>
        <ChalkChart caption={desk.chart.caption} />
      </section>
    </>
  );
}
