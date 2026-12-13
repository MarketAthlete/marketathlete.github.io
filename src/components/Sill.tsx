import Link from "next/link";
import { desk } from "@/data/desk";
import { said } from "@/data/said";
import { site } from "@/data/site";
import Cookie from "./Cookie";
import Icon from "./Icon";
import Line from "./Line";
import SillClock from "./SillClock";
import SillStrip from "./SillStrip";
import Welcome from "./Welcome";
import Window from "./Window";

/*
 * The sill: a thin strip that stays at the foot of the screen on every page. It holds what should never be far
 * away, in the order the sister sites share: the cookie in the corner (what the house remembers); the time of
 * day, in the house's voice; the welcome; the way out for anyone who is lost; what changed; the house as it was
 * (every earlier version, always shown); the map of the whole home; "Not financial advice"; and GitHub twice, on
 * purpose: the cat for Erkan's home there, and </> for how this house is built. Every door has a small picture
 * from Tabler (the cookie is the house's own drawing). Where the strip is wider than the screen it moves
 * sideways, and a small button at each end says there is more that way (SillStrip.tsx).
 */
export default function Sill() {
  const s = site.sill;
  /* The exchanges the line names, when they are open: the ones with doors, not the futures market's round the clock. */
  const exchanges = desk.clock.sessions.filter((x) => x.group !== "globex");
  return (
    <nav className="sill" aria-label={s.label}>
      <div className="frame sill-frame">
        <SillStrip more={s.more} back={s.back}>
          <Cookie close={site.ui.close} />
          <SillClock sessions={exchanges} words={s.time} />
          <Welcome
            words={site.welcome}
            schemes={{ asia: site.schemes.asia, newyork: site.schemes.newyork }}
            heats={{ low: site.heat.low, medium: site.heat.medium, high: site.heat.high }}
          />
          <Link href="/pantry/">
            <Icon name="help-circle" />
            {site.ui.lost}
          </Link>
          <a href={s.changelog.href}>
            <Icon name="notebook" />
            {s.changelog.label}
          </a>
          <Link href={s.earlier.href} title={s.earlier.title}>
            <Icon name="history" />
            <span className="sill-wide">{s.earlier.long}</span>
            <span className="sill-narrow">{s.earlier.label}</span>
          </Link>
          <a href={s.map.href}>
            <Icon name="map" />
            {s.map.label}
          </a>
          <Window
            label={
              <>
                <Icon name="info-circle" />
                {s.advice.label}
              </>
            }
            title={s.advice.title}
            close={site.ui.close}
            className="sill-advice"
            card="sill-window"
          >
            <p className="window-lead">{site.risk}</p>
            <Line s={said.notAdvice} size="small" />
          </Window>
          <a href={s.home.href} rel="noopener noreferrer" className="sill-end" title={s.home.title}>
            <Icon name="brand-github" />
            {s.home.label}
          </a>
          <a href={s.source.href} rel="noopener noreferrer" title={s.source.title}>
            <Icon name="code" />
            {s.source.label}
          </a>
        </SillStrip>
      </div>
    </nav>
  );
}
