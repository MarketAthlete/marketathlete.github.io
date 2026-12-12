import type { CSSProperties } from "react";
import { at } from "@/util/base";

/*
 * One of the small pictures in the bar. Each is a file of this site's own, in public/assets/icons/tabler/, copied
 * as it is from Tabler Icons (MIT: the licence is beside them, and PROVENANCE.md lists them). The file is used
 * as a stencil, so the picture takes the colour of the words beside it. It says nothing to a screen reader: the
 * word beside it does.
 */
export type IconName = "door" | "mailbox" | "heart-handshake" | "moon" | "sun";

export default function Icon({ name }: { name: IconName }) {
  return <span className="icon" aria-hidden="true" style={{ "--icon": `url(${at(`/assets/icons/tabler/${name}.svg`)})` } as CSSProperties} />;
}
