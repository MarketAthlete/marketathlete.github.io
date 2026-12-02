import RoomHead from "@/components/RoomHead";
import { UploadCard } from "@/components/Uploads";
import { film } from "@/data/film";
import { uploads } from "@/data/uploads";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("film");

/* The film room: every upload, with its own thumbnail. */
export default function FilmRoom() {
  const of = (k: string) => uploads.filter((u) => u.kind === k);
  const streams = of("stream");
  const years = [...new Set(streams.map((u) => u.date.slice(0, 4)))];
  return (
    <>
      <RoomHead id="film">
        <p className="lead" style={{ fontSize: "1.375rem", maxWidth: "30rem" }}>
          {film.lede}
        </p>
        <div className="prose">
          <p>{film.intro}</p>
          <p>
            <a href={film.channel.href} rel="noopener noreferrer">
              {film.channel.label}
            </a>
          </p>
        </div>
      </RoomHead>

      <section className="band frame">
        <h2>{`${film.shortsTitle} (${of("short").length})`}</h2>
        <div className="uploads">
          {of("short").map((u) => (
            <UploadCard key={u.id} u={u} />
          ))}
        </div>
      </section>

      <section className="band frame">
        <h2>{`${film.videosTitle} (${of("video").length})`}</h2>
        <div className="uploads">
          {of("video").map((u) => (
            <UploadCard key={u.id} u={u} />
          ))}
        </div>
      </section>

      <section className="band frame">
        <h2>{`${film.streamsTitle} (${streams.length})`}</h2>
        {years.map((y) => (
          <div key={y}>
            <h3 className="year">{y}</h3>
            <div className="uploads">
              {streams
                .filter((u) => u.date.startsWith(y))
                .map((u) => (
                  <UploadCard key={u.id} u={u} />
                ))}
            </div>
          </div>
        ))}
        <p className="note" style={{ marginTop: "2rem" }}>
          {film.pictures}
        </p>
      </section>
    </>
  );
}
