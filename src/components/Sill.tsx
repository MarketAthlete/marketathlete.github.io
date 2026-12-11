import Link from "next/link";
import { site } from "@/data/site";
import Cookie from "./Cookie";
import Welcome from "./Welcome";

/*
 * The sill: a thin strip that stays at the foot of the screen on every page.
 * It holds what should never be far away: the cookie in the corner (what the house
 * remembers), the welcome, the way out for anyone who is lost, what changed, the map
 * of the whole home, and how the house is built.
 */
export default function Sill() {
  const s = site.sill;
  return (
    <nav className="sill" aria-label={s.label}>
      <div className="frame sill-inner">
        <Cookie close={site.ui.close} />
        <Welcome
          words={site.welcome}
          schemes={{ asia: site.schemes.asia, newyork: site.schemes.newyork }}
          heats={{ low: site.heat.low, medium: site.heat.medium, high: site.heat.high }}
        />
        <Link href="/pantry/">{site.ui.lost}</Link>
        <a href={s.changelog.href}>{s.changelog.label}</a>
        <a href={s.map.href}>{s.map.label}</a>
        <a href={s.source.href} rel="noopener noreferrer" className="sill-end">
          {s.source.label}
          <span className="sill-wide">{s.source.wide}</span>
        </a>
      </div>
    </nav>
  );
}
