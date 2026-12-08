import Link from "next/link";
import { site } from "@/data/site";
import Mark from "./Mark";

/*
 * The foot of every page: the gift line, the risk line, what the device remembers, and where the house is built.
 * Erkan's mark stands beside the foot's words, the way a maker's mark is stamped at the end of a page.
 */
export default function Footer() {
  return (
    <footer className="foot">
      <div className="frame foot-inner">
        <Mark src={site.markPicture.src} size={40} className="foot-mark" />
        <div className="foot-words">
          <p className="foot-gift">{site.gift}</p>
          <p>{site.risk}</p>
          <p>{site.footer.remembers}</p>
          <p>
            <a href={site.footer.changelog.href}>{site.footer.changelog.label}</a>
            {". "}
            <Link href={site.footer.earlier.href}>{site.footer.earlier.label}</Link>
            {". "}
            <a href={site.footer.source.href} rel="noopener noreferrer">
              {site.footer.source.label}
            </a>
            {". "}
            {site.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
