import Link from "next/link";
import { site } from "@/data/site";
import { support } from "@/data/support";
import Mark from "./Mark";
import Controls from "./Controls";
import PlanWindow from "./PlanWindow";
import Window from "./Window";

/* The bar at the top of every page: the name, the rooms (the plan, popped out), the scheme, the heat, and Support. */
export default function Bar() {
  return (
    <div className="bar">
      <div className="frame bar-inner">
        <Link href="/" className="bar-name">
          <Mark src={site.markPicture.src} size={32} className="bar-mark" />
          {site.name}
        </Link>
        <PlanWindow />
        <Controls
          schemeLabel={site.schemes.label}
          schemes={{ asia: site.schemes.asia, newyork: site.schemes.newyork }}
          heatLabel={site.heat.label}
          heats={{ low: site.heat.low, medium: site.heat.medium, high: site.heat.high }}
        />
        <Window label={site.ui.support} title={support.title} close={site.ui.close} className="bar-button bar-support">
          <SupportWords />
        </Window>
      </div>
    </div>
  );
}

/* What the Support window says. It takes no payment and holds nothing. */
function SupportWords() {
  return (
    <div className="support">
      <p className="window-lead">{support.lead}</p>
      <ul className="ways">
        {support.ways.map((w) => (
          <li key={w.name}>
            <h3>{w.name}</h3>
            <p>{w.text}</p>
            <a href={w.link.href} rel="noopener noreferrer" className="link">
              {w.link.label}
            </a>
          </li>
        ))}
      </ul>
      <h3 className="window-sub">{support.linksTitle}</h3>
      <p className="note">
        {support.linksLead}{" "}
        <a href={support.linksSource.href} rel="noopener noreferrer">
          {support.linksSource.label}
        </a>
        .
      </p>
      <ul className="ref-links">
        {support.links.map((l) => (
          <li key={l.label}>
            <a href={l.href} rel="noopener noreferrer sponsored" className="link">
              {l.label}
            </a>
            <span className="note"> {l.note}</span>
          </li>
        ))}
      </ul>
      {site.supportHandle ? (
        <div className="support-money">
          <h3 className="window-sub">{support.moneyTitle}</h3>
          {site.supportNote ? <p>{site.supportNote}</p> : null}
          <p>
            <span className="note">{site.supportHandleLabel}</span> <b className="selectable">{site.supportHandle}</b>
          </p>
        </div>
      ) : null}
      <p className="note">{site.risk}</p>
    </div>
  );
}
