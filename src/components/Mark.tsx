import { at } from "@/util/base";

/*
 * Erkan's mark, small, beside the name (its file is named in src/data/site.ts, as markPicture). It is the
 * picture as it is: whole, on its own black square, in Erkan's own colours. It is never recoloured, cropped or
 * animated, and it does not change with the scheme or the heat. A plain picture of this site's own file, so
 * each copy on a page stands alone. The name stands beside it and says it, so the picture is silent (alt="").
 */
export default function Mark({ src, size, className }: { src: string; size: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={at(src)}
      alt=""
      width={size}
      height={size}
      className={className ? `mark-picture ${className}` : "mark-picture"}
      decoding="async"
    />
  );
}
