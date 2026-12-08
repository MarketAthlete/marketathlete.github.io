import type { Upload } from "@/data/uploads";
import { at } from "@/util/base";
import { longDate, length } from "@/util/dates";

const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/* An upload with its own thumbnail. The picture is the channel's, copied into this house. */
export function UploadCard({ u }: { u: Upload }) {
  return (
    <a className={`upload upload-${u.kind}`} href={watch(u.id)} rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(`/assets/thumbs/${u.id}.jpg`)} width={320} height={180} alt="" loading="lazy" decoding="async" />
      <span className="upload-title">{u.title}</span>
      <span className="upload-meta">
        {longDate(u.date)}
        {u.seconds ? `, ${length(u.seconds)}` : ""}
      </span>
    </a>
  );
}

/* A row on the tape: a date, a title, a length. */
export function TapeRow({ u }: { u: Upload }) {
  return (
    <li>
      <a href={watch(u.id)} rel="noopener noreferrer">
        <time dateTime={u.date}>{longDate(u.date)}</time>
        <span className="tape-title">{u.title}</span>
        <span className="tape-length">{length(u.seconds)}</span>
      </a>
    </li>
  );
}
