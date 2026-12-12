import Link from "next/link";
import { desk } from "@/data/desk";
import { said } from "@/data/said";
import { site } from "@/data/site";
import Cookie from "./Cookie";
import Line from "./Line";
import SillClock from "./SillClock";
import SillMore from "./SillMore";
import Welcome from "./Welcome";
import Window from "./Window";

/*
 * The sill: a thin strip that stays at the foot of the screen on every page. It holds what should never be far
 * away, in the order the sister sites share: the cookie in the corner (what the house remembers); the time of
 * day, in the house's voice; the welcome; the way out for anyone who is lost; what changed; the map of the whole
 * home; "Not financial advice"; and how the house is built. Where the strip is wider than the screen it moves
 * sideways, and a small button at its end says there is more.
 */
export default function Sill() {
  const s = site.sill;
  return (
    <nav className="sill" aria-label={s.label}>
      <div className="frame sill-frame">
        <div className="sill-inner">
          <Cookie close={site.ui.close} />
          <SillClock markets={desk.clock.markets} words={s.time} />
          <Welcome
            words={site.welcome}
            schemes={{ asia: site.schemes.asia, newyork: site.schemes.newyork }}
            heats={{ low: site.heat.low, medium: site.heat.medium, high: site.heat.high }}
          />
          <Link href="/pantry/">{site.ui.lost}</Link>
          <a href={s.changelog.href}>{s.changelog.label}</a>
          <a href={s.map.href}>{s.map.label}</a>
          <Window label={s.advice.label} title={s.advice.title} close={site.ui.close} className="sill-advice" card="sill-window">
            <p className="window-lead">{site.risk}</p>
            <Line s={said.notAdvice} size="small" />
          </Window>
          <a href={s.source.href} rel="noopener noreferrer" className="sill-end">
            {s.source.label}
            <span className="sill-wide">{s.source.wide}</span>
          </a>
        </div>
        <SillMore label={s.more} />
      </div>
    </nav>
  );
}
