import Kept from "@/components/Kept";
import Line from "@/components/Line";
import RoomHead from "@/components/RoomHead";
import { table } from "@/data/table";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("table");

/* The table: where Erkan hosts. */
export default function TheTable() {
  return (
    <>
      <RoomHead id="table">
        <p className="lead" style={{ fontSize: "1.375rem", maxWidth: "30rem" }}>
          {table.lede}
        </p>
        <div className="prose">
          {table.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </RoomHead>

      <section className="band frame">
        <h2>{table.seatsTitle}</h2>
        <div className="sets">
          {table.seats.map((s) => (
            <div className="set" key={s.name}>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
              <a href={s.link.href} rel="noopener noreferrer" className="link">
                {s.link.label}
              </a>
              {s.also ? (
                <a href={s.also.href} rel="noopener noreferrer" className="link">
                  {s.also.label}
                </a>
              ) : null}
              {s.note ? <p className="note">{s.note}</p> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="band frame">
        <h2>{table.cookedTitle}</h2>
        <Line s={table.cooked} />
        <p className="note" style={{ marginTop: "1rem" }}>
          {table.cookedNote}
        </p>
      </section>

      <section className="band frame">
        {/* One sentence, shown only while src/data/table.ts holds it. */}
        {table.family.text ? <p className="family-line">{table.family.text}</p> : null}
        <Kept>{table.kept}</Kept>
      </section>
    </>
  );
}
