import Drill from "@/components/Drill";
import Kept from "@/components/Kept";
import Line from "@/components/Line";
import RoomHead from "@/components/RoomHead";
import { UploadCard } from "@/components/Uploads";
import { training } from "@/data/training";
import { uploads } from "@/data/uploads";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("training");

/* The training floor. */
export default function TrainingFloor() {
  const shorts = uploads.filter((u) => training.shorts.includes(u.id));
  const d = training.drill;
  return (
    <>
      <RoomHead id="training">
        <Line s={training.lede} />
        <div className="prose">
          {training.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <Line s={training.second} size="small" />
      </RoomHead>

      <section className="band frame">
        <h2>{training.shortsTitle}</h2>
        <p className="lead">{training.shortsNote}</p>
        <div className="uploads">
          {shorts.map((u) => (
            <UploadCard key={u.id} u={u} />
          ))}
        </div>
        <div className="stack" style={{ marginTop: "2.5rem" }}>
          {training.lines.map((s) => (
            <Line key={s.text} s={s} />
          ))}
        </div>
      </section>

      <section className="band frame">
        <Kept>{training.kept}</Kept>
      </section>

      <section className="band frame" id="drill">
        <h2>{d.title}</h2>
        <p className="lead">{d.lead}</p>
        <Drill words={{ hold: d.hold, holdHelp: d.holdHelp, again: d.again, reps: d.reps, results: d.results, done: d.done }} />
        <div style={{ marginTop: "2rem" }}>
          <Line s={d.closing} size="small" />
        </div>
      </section>
    </>
  );
}
