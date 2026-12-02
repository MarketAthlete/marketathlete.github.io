import type { ReactNode } from "react";
import { site } from "@/data/site";

/*
 * A place kept for Erkan. It is drawn the way the plan draws a kept room: a
 * dashed outline and an open door, with one line saying what would go there.
 * It never holds anything made up.
 */
export default function Kept({ children }: { children: ReactNode }) {
  return (
    <p className="kept">
      <svg viewBox="0 0 34 34" aria-hidden="true" className="kept-door">
        <path d="M4 30 V4 M4 4 H30" />
        <path d="M4 30 A26 26 0 0 0 30 4" className="kept-swing" />
      </svg>
      <span>
        <b>{site.ui.kept}.</b> {children}
      </span>
    </p>
  );
}
