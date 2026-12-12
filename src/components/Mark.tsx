import { site } from "@/data/site";
import { at } from "@/util/base";

/*
 * Erkan's mark, in both of its forms (the two files are named in src/data/site.ts, as markPicture).
 *
 *   Asia (night)        the mark on its own black square, lit like a neon sign on a dark wall: over it lie a
 *                       soft copy of the same shapes (the glow, each part in its own colour) and a sharp one.
 *   New York (morning)  the clear mark, with no square behind it, standing on the steel.
 *
 * Erkan's colours are never changed, the mark is never cropped, and nothing moves: the glow is still. Which form
 * shows is decided by the stylesheet from the scheme on the page's root, so the right one is there on the first
 * paint. Beside the name the mark is silent (alt=""), because the name says it; where it stands alone, pass `alt`.
 * The clear copy carries it, since that copy is on the page in both schemes, so it is said once.
 */
export default function Mark({ size, className, alt = "" }: { size: number; className?: string; alt?: string }) {
  const { src, clear } = site.markPicture;
  return (
    <span className={className ? `mark ${className}` : "mark"}>
      {/* Plain pictures of this site's own files, so each copy on a page stands alone. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(src)} alt="" width={size} height={size} className="mark-night" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(clear)} alt="" width={size} height={size} className="mark-glow" decoding="async" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={at(clear)} alt={alt} width={size} height={size} className="mark-day" decoding="async" />
    </span>
  );
}
