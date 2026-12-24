import { site } from "@/data/site";
import { support } from "@/data/support";
import Kept from "./Kept";

/*
 * What the Support window and the Support page (/support/) both say, from src/data/support.ts. One component
 * draws it for both, so they cannot differ. `within` is the level of the heading above it: 1 on the page, 2 in a
 * window. It takes no payment and holds nothing.
 */
export default function SupportWords({ within }: { within: 1 | 2 }) {
  const Heading = within === 1 ? "h2" : "h3";
  return (
    <div className="support">
      <p className="window-lead">{support.lead}</p>
      <ul className="ways">
        {support.ways.map((w) => (
          <li key={w.name}>
            <Heading className="way-name">{w.name}</Heading>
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
          <Heading className="window-sub">{support.moneyTitle}</Heading>
          {site.supportNote ? <p>{site.supportNote}</p> : null}
          <p>
            <span className="note">{site.supportHandleLabel}</span> <b className="selectable">{site.supportHandle}</b>
          </p>
        </div>
      ) : (
        <div className="support-kept">
          <Heading className="window-sub">{support.wallet.title}</Heading>
          <Kept>{support.wallet.kept}</Kept>
        </div>
      )}
      <Heading className="window-sub">{support.linksTitle}</Heading>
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
        <Heading className="window-sub">{support.deals.title}</Heading>
        <Kept>{support.deals.kept}</Kept>
      </div>
      <p className="note" style={{ marginTop: "1.25rem" }}>
        {site.risk}
      </p>
    </div>
  );
}
