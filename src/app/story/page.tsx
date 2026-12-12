import Kept from "@/components/Kept";
import Mark from "@/components/Mark";
import RoomHead from "@/components/RoomHead";
import { site } from "@/data/site";
import { story } from "@/data/story";
import { at } from "@/util/base";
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
          <figure>
            {/* A plain picture: a static site has no image server, and the file is this house's own. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={at(story.portrait.src)} alt={story.portrait.alt} width={400} height={400} loading="lazy" decoding="async" />
            <figcaption className="note">
              <a href={story.portrait.href} rel="noopener noreferrer" className="link">
                {story.portrait.credit}
              </a>
            </figcaption>
          </figure>
          <figure>
            <Mark size={400} alt={site.markPicture.alt} sign />
            <figcaption className="note">
              <a href={story.mark.href} rel="noopener noreferrer" className="link">
                {story.mark.credit}
              </a>{" "}
              {story.mark.both}
            </figcaption>
          </figure>
        </div>
      </section>

      {/*
        The record as a hallway: where the browser can, and the visitor has not asked for less motion, scrolling
        walks along it, past one doorway for each date, to the last doorway, which is open and kept for Erkan's
        own telling. Everywhere else it is the plain list it always was. Nothing here is written for Erkan.
      */}
      <section className="band frame">
        <div className="hall">
          <div className="hall-view">
            <h2>{story.recordTitle}</h2>
            <p className="hall-hint">{site.ui.hallHint}</p>
            <ol className="record hall-track">
              {story.record.map((r) => (
                <li key={r.when}>
                  <span className="when">{r.when}</span>
                  <span>{r.what}</span>
                </li>
              ))}
              <li className="hall-end">
                <svg viewBox="0 0 34 34" aria-hidden="true" className="kept-door">
                  <path d="M4 30 V4 M4 4 H30" />
                  <path d="M4 30 A26 26 0 0 0 30 4" className="kept-swing" />
                </svg>
                <span className="hall-kept">
                  <b>{site.ui.kept}.</b> {story.kept[0]}
                </span>
              </li>
            </ol>
          </div>
        </div>
        <p className="note" style={{ marginTop: "0.8rem" }}>
          {story.recordNote}
        </p>
      </section>

      <section className="band frame">
        <div className="stack">
          {story.kept.slice(1).map((k) => (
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
