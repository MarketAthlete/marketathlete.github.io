import type { Said } from "@/data/said";
import { site } from "@/data/site";
import Cite from "./Cite";

/* One of Erkan's own lines, in Erkan's words, with where it was said. */
export default function Line({ s, size = "normal" }: { s: Said; size?: "big" | "normal" | "small" }) {
  return (
    <figure className={`line line-${size}`}>
      <blockquote>
        <p>“{s.text}”</p>
      </blockquote>
      <figcaption>
        <span className="line-who">{site.person}</span>, <Cite s={s} />
      </figcaption>
    </figure>
  );
}
