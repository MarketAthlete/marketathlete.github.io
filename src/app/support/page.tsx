import type { Metadata } from "next";
import SupportWords from "@/components/SupportWords";
import { site } from "@/data/site";
import { support } from "@/data/support";
import { at } from "@/util/base";

export const metadata: Metadata = {
  title: support.title,
  description: support.lead,
  alternates: { canonical: support.href },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: support.title,
    description: support.lead,
    url: support.href,
    images: [{ url: at(site.share.src), width: site.share.width, height: site.share.height, alt: site.share.alt }],
  },
};

/*
 * Support, as a page: the same words as the window that opens from the bar and from the foot of every page, drawn
 * by the same component from the same file (src/data/support.ts). It is not a room, so it is not on the plan.
 */
export default function SupportPage() {
  return (
    <>
      <header className="room-head frame">
        <div className="room-head-words">
          <h1>{support.title}</h1>
        </div>
      </header>
      <section className="band frame">
        <SupportWords within={1} />
      </section>
    </>
  );
}
