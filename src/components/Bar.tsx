import Link from "next/link";
import { contact } from "@/data/contact";
import { site } from "@/data/site";
import { support } from "@/data/support";
import Mark from "./Mark";
import Controls from "./Controls";
import Icon from "./Icon";
import PlanWindow from "./PlanWindow";
import Window from "./Window";

/*
 * The bar at the top of every page: the name, the rooms (the plan, popped out), the scheme, the heat, Support,
 * and Contact straight after it (the letterbox, as a window). Each button has a small picture beside its word.
 */
export default function Bar() {
  return (
    <div className="bar">
      <div className="frame bar-inner">
        <Link href="/" className="bar-name">
          <Mark size={32} className="bar-mark" />
          {site.name}
        </Link>
        <PlanWindow />
        <Controls
          schemeLabel={site.schemes.label}
          schemes={{ asia: site.schemes.asia, newyork: site.schemes.newyork }}
          heatLabel={site.heat.label}
          heats={{ low: site.heat.low, medium: site.heat.medium, high: site.heat.high }}
        />
        <Window
          label={
            <>
              <Icon name="heart-handshake" />
              <span>{site.ui.support}</span>
            </>
          }
          title={support.title}
          close={site.ui.close}
          className="bar-button bar-support"
        >
          <SupportWords />
        </Window>
        <Window
          label={
            <>
              <Icon name="mailbox" />
              <span>{contact.quick.button}</span>
            </>
          }
          title={contact.quick.title}
          close={site.ui.close}
          className="bar-button bar-contact"
        >
          <ContactWords />
        </Window>
      </div>
    </div>
  );
}

/* The letterbox, as a window: the same links as the room, and a door to the room itself. No form, no address. */
function ContactWords() {
  return (
    <div className="support">
      <p className="window-lead">{contact.lede}</p>
      <ul className="ways">
        {contact.links.map((l) => (
          <li key={l.href}>
            <h3>{l.label}</h3>
            <p>{l.note}</p>
            <a href={l.href} rel="noopener noreferrer" className="link">
              {l.handle}
            </a>
          </li>
        ))}
      </ul>
      <p className="note" style={{ marginTop: "1.25rem" }}>
        {contact.note}
      </p>
      <p className="actions" style={{ marginTop: "1rem" }}>
        <Link href={contact.quick.room.href} className="link">
          {contact.quick.room.label}
        </Link>
      </p>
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
