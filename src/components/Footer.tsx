import { site } from "@/data/site";

/* The foot of every page: the gift line, the risk line, what the device remembers, and where the house is built. */
export default function Footer() {
  return (
    <footer className="foot">
      <div className="frame foot-inner">
        <p className="foot-gift">{site.gift}</p>
        <p>{site.risk}</p>
        <p>{site.footer.remembers}</p>
        <p>
          <a href={site.footer.changelog.href}>{site.footer.changelog.label}</a>
          {". "}
          <a href={site.footer.source.href} rel="noopener noreferrer">
            {site.footer.source.label}
          </a>
          {". "}
          {site.footer.rights}
        </p>
      </div>
    </footer>
  );
}
