import RoomHead from "@/components/RoomHead";
import { contact } from "@/data/contact";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("letterbox");

function Finds({ list }: { list: { label: string; handle: string; href: string; note: string }[] }) {
  return (
    <ul className="finds">
      {list.map((l) => (
        <li key={l.href}>
          <a href={l.href} rel="noopener noreferrer me">
            <b>{l.label}</b>
            <span>
              {l.handle}
              <span>{l.note}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* The letterbox: where to find Erkan. A list of links, and nothing else. */
export default function Letterbox() {
  return (
    <>
      <RoomHead id="letterbox">
        <p className="lead" style={{ fontSize: "1.375rem", maxWidth: "30rem" }}>
          {contact.lede}
        </p>
      </RoomHead>

      <section className="band frame">
        <Finds list={contact.links} />
        <p className="note" style={{ marginTop: "1rem", maxWidth: "40rem" }}>
          {contact.note}
        </p>
      </section>

      <section className="band frame">
        <h2>{contact.alsoTitle}</h2>
        <Finds list={contact.also} />
      </section>
    </>
  );
}
