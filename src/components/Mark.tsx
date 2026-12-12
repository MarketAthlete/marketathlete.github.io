import { site } from "@/data/site";
import { at } from "@/util/base";

/*
 * Erkan's mark (the two files are named in src/data/site.ts, as markPicture). Whole, in Erkan's own colours,
 * never cropped, and nothing moves: where it is lit, the light is still.
 *
 *   small (the bar, the board by the door, the foot, the clock)
 *       the clear mark, with no square behind it, in both schemes. By night it keeps its light: a soft copy
 *       of the same picture lies under the sharp one, so each part glows in its own colour.
 *   sign (the story)
 *       by night the mark on its own black square, lit like a neon sign on a dark wall; by morning the clear
 *       mark, standing in its frame.
 *
 * Which form shows is decided by the stylesheet from the scheme on the page's root, so the right one is there on
 * the first paint. Beside the name the mark is silent (alt=""), because the name says it; where it stands alone,
 * pass `alt`. The sharp clear copy carries it, so it is said once.
 */
export default function Mark({ size, className, alt = "", sign = false }: { size: number; className?: string; alt?: string; sign?: boolean }) {
  const { src, clear } = site.markPicture;
  const cls = ["mark", sign ? "mark-sign" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <span className={cls}>
      {/* Plain pictures of this site's own files, so each copy on a page stands alone. */}
      {sign ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={at(src)} alt="" width={size} height={size} className="mark-night" decoding="async" />
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(clear)} alt="" width={size} height={size} className="mark-glow" decoding="async" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(clear)} alt={alt} width={size} height={size} className="mark-day" decoding="async" />
    </span>
  );
}
