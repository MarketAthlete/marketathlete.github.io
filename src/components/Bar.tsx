import Link from "next/link";
import { contact } from "@/data/contact";
import { earlier } from "@/data/earlier";
import { room, type RoomId } from "@/data/rooms";
import { site } from "@/data/site";
import { support } from "@/data/support";
import { at } from "@/util/base";
import Mark from "./Mark";
import Controls from "./Controls";
import Icon, { type IconName } from "./Icon";
import Kept from "./Kept";
import PlanWindow from "./PlanWindow";
import Where from "./Where";
import Window from "./Window";

/*
 * The bar at the top of every page, in the order the sister sites share: the mark and the name, then a pipe and
 * the room the visitor is in; Rooms (the plan, popped out); Explore (Shout-outs and the pantry); GitHub (the home,
 * the source, what changed, the map, the house as it was, which is always there, and the preview, only when one
 * is published); the scheme and the heat, each a button with its drawer; Support; and Contact straight after it
 * (the letterbox, as a window). Each has a small picture beside its word.
 */
export default function Bar() {
  const { explore, github } = site.menus;
  const doors = [
    ...github.items,
    { ...github.earlier, href: at(github.earlier.href) },
    ...(earlier.preview.there ? [{ ...github.preview, href: at(github.preview.href) }] : []),
  ];
  return (
    <div className="bar">
      <div className="frame bar-inner">
        <span className="bar-left">
          <Link href="/" className="bar-name">
            <Mark size={32} className="bar-mark" />
            <span className="bar-name-words">{site.name}</span>
          </Link>
          <Where label={site.ui.youAreIn} />
        </span>
        <PlanWindow />
        <Window
          label={
            <>
              <Icon name="compass" />
              <span>{explore.label}</span>
            </>
          }
          name={explore.label}
          title={explore.title}
          close={site.ui.close}
          className="bar-button bar-menu bar-explore"
          card="menu-window"
        >
          <p className="window-lead">{explore.lead}</p>
          <ul className="welcome-doors menu-doors">
            {explore.rooms.map((id) => {
              const r = room(id as RoomId);
              return (
                <li key={r.id}>
                  <Link href={r.href ?? "/"}>
                    <b>{r.name}</b>
                    <small>
                      {r.kept ? `${site.ui.kept}. ` : ""}
                      {r.line}
                    </small>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Window>
        <Window
          label={
            <>
              <Icon name="brand-github" />
              <span>{github.label}</span>
            </>
          }
          name={github.label}
          title={github.title}
          close={site.ui.close}
          className="bar-button bar-menu bar-github"
          card="menu-window"
        >
          <p className="window-lead">{github.lead}</p>
          <ul className="welcome-doors menu-doors">
            {doors.map((d) => (
              <li key={d.href} className="menu-door-with-icon">
                <a href={d.href} rel="noopener noreferrer">
                  <Icon name={d.icon as IconName} />
                  <b>{d.name}</b>
                  <small>{d.line}</small>
                </a>
              </li>
            ))}
          </ul>
        </Window>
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
      {/* A way to give straight from one's own wallet: kept, and said to be, until Erkan gives an address. */}
      {site.supportHandle ? (
        <div className="support-money">
          <h3 className="window-sub">{support.moneyTitle}</h3>
          {site.supportNote ? <p>{site.supportNote}</p> : null}
          <p>
            <span className="note">{site.supportHandleLabel}</span> <b className="selectable">{site.supportHandle}</b>
          </p>
        </div>
      ) : (
        <div className="support-kept">
          <h3 className="window-sub">{support.wallet.title}</h3>
          <Kept>{support.wallet.kept}</Kept>
        </div>
      )}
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
      {/* Last in the window: a code or a deal of Erkan's own. Kept, and said to be, until Erkan publishes one. */}
      <div className="support-kept">
        <h3 className="window-sub">{support.deals.title}</h3>
        <Kept>{support.deals.kept}</Kept>
      </div>
      <p className="note" style={{ marginTop: "1.25rem" }}>
        {site.risk}
      </p>
    </div>
  );
}
