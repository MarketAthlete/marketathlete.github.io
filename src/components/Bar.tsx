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
import PlanWindow from "./PlanWindow";
import SupportWords from "./SupportWords";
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
          <SupportWords within={2} />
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
