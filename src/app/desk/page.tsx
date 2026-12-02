import ChalkChart from "@/components/ChalkChart";
import Line from "@/components/Line";
import RoomHead from "@/components/RoomHead";
import SessionClock from "@/components/SessionClock";
import { TapeRow } from "@/components/Uploads";
import { desk } from "@/data/desk";
import { site } from "@/data/site";
import { uploads } from "@/data/uploads";
import { longDate } from "@/util/dates";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("desk");

/* The desk: the trading room. */
export default function Desk() {
  const streams = uploads.filter((u) => u.kind === "stream");
  const count = (k: string) => uploads.filter((u) => u.kind === k).length;
  const years = [...new Set(uploads.map((u) => u.date.slice(0, 4)))].sort().reverse();
  const perYear = years.map((y) => ({ y, n: uploads.filter((u) => u.date.startsWith(y)).length }));
  const most = Math.max(...perYear.map((p) => p.n));
  const first = streams[streams.length - 1];
  const latest = streams[0];
  const c = desk.clock;

  return (
    <>
      <RoomHead id="desk">
        <Line s={desk.lede} />
        <div className="prose">
          {desk.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </RoomHead>

      <section className="band frame">
        <h2>{c.title}</h2>
        <p className="lead">{c.lead}</p>
        <SessionClock
          markets={c.markets}
          words={{ now: c.now, open: c.open, closed: c.closed, opensIn: c.opensIn, closesIn: c.closesIn }}
        />
        <div className="prose">
          <p>{c.globex}</p>
          <p className="note">{c.note}</p>
        </div>
      </section>

      <section className="band frame">
        <h2>{desk.watch.title}</h2>
        <div className="sets">
          {desk.watch.ways.map((w) => (
            <div className="set" key={w.name}>
              <h3>{w.name}</h3>
              <p>{w.text}</p>
              <a href={w.link.href} rel="noopener noreferrer" className="link">
                {w.link.label}
              </a>
              {"also" in w && w.also ? (
                <a href={w.also.href} rel="noopener noreferrer" className="link">
                  {w.also.label}
                </a>
              ) : null}
            </div>
          ))}
        </div>
        <div className="stack" style={{ marginTop: "2rem" }}>
          <Line s={desk.watch.sevenDays} />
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

      <section className="band frame">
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
