import Link from "next/link";
import { site } from "@/data/site";
import { support } from "@/data/support";
import Icon from "./Icon";
import Mark from "./Mark";
import SupportWords from "./SupportWords";
import Window from "./Window";

/*
 * The foot of every page: the gift line, the risk line, what the device remembers, and where the house is built.
 * Erkan's mark stands beside the foot's words, the way a maker's mark is stamped at the end of a page.
 * Support is here too, on every page: it opens the same window as the bar's, and without JavaScript the page.
 * Every link has its small picture, from Tabler. GitHub is there twice, on purpose: the cat for Erkan's home on
 * GitHub, and </> for how this house is built.
 */
export default function Footer() {
  const f = site.footer;
  return (
    <footer className="foot">
      <div className="frame foot-inner">
        <Mark size={40} className="foot-mark" />
        <div className="foot-words">
          <p className="foot-gift">{site.gift}</p>
          <p>{site.risk}</p>
          <p>{f.remembers}</p>
          <div>
            <ul className="foot-links">
              <li>
                <Window
                  label={
                    <>
                      <Icon name="heart-handshake" />
                      {support.title}
                    </>
                  }
                  title={support.title}
                  close={site.ui.close}
                  href={support.href}
                >
                  <SupportWords within={2} />
                </Window>
              </li>
              <li>
                <a href={f.changelog.href}>
                  <Icon name="notebook" />
                  {f.changelog.label}
                </a>
              </li>
              <li>
                <Link href={f.earlier.href}>
                  <Icon name="history" />
                  {f.earlier.label}
                </Link>
              </li>
              <li>
                <a href={f.map.href}>
                  <Icon name="map" />
                  {f.map.label}
                </a>
              </li>
              <li>
                <a href={f.home.href} rel="noopener noreferrer">
                  <Icon name="brand-github" />
                  {f.home.label}
                </a>
              </li>
              <li>
                <a href={f.source.href} rel="noopener noreferrer">
                  <Icon name="code" />
                  {f.source.label}
                </a>
              </li>
            </ul>
            <p>{f.rights}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
