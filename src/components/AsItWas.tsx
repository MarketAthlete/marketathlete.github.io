import { earlier } from "@/data/earlier";
import { site } from "@/data/site";
import { base } from "@/util/base";

/*
 * The house as it was: a shelf in the pantry with one jar for each version of the house, oldest first. Every jar
 * stands on the same board and carries the day it was put up. A jar that can be opened has its name as the link,
 * "You are here" marks the house as it stands today, and the preview, when there is one, stands last.
 *
 * The links are plain addresses on purpose. An earlier version and the preview each live in a folder at the
 * house's own address, so the same link is right from the house, from the preview and from any earlier version.
 *
 * Read from inside the preview, "You are here" moves to the preview's jar and today's house becomes a link.
 */
export default function AsItWas() {
  const e = earlier;
  const inPreview = base === "/preview";
  const here = (
    <span className="put-up-here">
      <span className="here-dot" aria-hidden="true" />
      {site.ui.youAreHere}
    </span>
  );
  return (
    <section className="band frame" id="as-it-was" aria-labelledby="as-it-was-title">
      <h2 id="as-it-was-title">{e.title}</h2>
      <p className="lead">{e.lede}</p>
      <ol className="shelf">
        {e.versions.map((v) => {
          const now = Boolean(v.now) && !inPreview;
          const link = v.open && !now;
          return (
            <li key={v.id} className="put-up" data-now={now ? "" : undefined} data-away={v.open ? undefined : ""}>
              <div className="jar">
                {now ? here : null}
                <span className="put-up-day">{v.day}</span>
                <span className="jar-name">
                  {link ? (
                    <a href={v.now ? "/" : `/earlier/${v.id}/`} aria-label={`${e.openLabel} ${v.name}, ${v.day}`}>
                      {v.name}
                    </a>
                  ) : (
                    v.name
                  )}
                </span>
                <span className="jar-line">{v.line}</span>
                {v.open ? null : (
                  <span className="put-up-away">
                    {e.away}. {e.awayNote}
                  </span>
                )}
                {v.entry ? (
                  <a className="put-up-changed" href={v.entry} aria-label={`${e.changedLabel} ${v.name}`}>
                    {e.changed}
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
        {e.preview.there || inPreview ? (
          <li className="put-up" data-coming="">
            <div className="jar">
              {inPreview ? here : null}
              <span className="put-up-day">{e.preview.label}</span>
              <span className="jar-name">{inPreview ? e.preview.name : <a href={e.preview.href}>{e.preview.name}</a>}</span>
              <span className="jar-line">{e.preview.line}</span>
            </div>
          </li>
        ) : null}
      </ol>
    </section>
  );
}
