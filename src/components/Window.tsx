"use client";

import { useId, useRef, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/data/site";
import { at } from "@/util/base";
import CardTop from "./CardTop";

/*
 * A window that opens over the page: the browser's own dialog. The words
 * inside it arrive ready-made from the server. Pressing a link inside it, the
 * dark around it, or Escape closes it.
 *
 * With `href`, the opener is a real link to a page that says the same: without
 * JavaScript, or with a new-tab press, the page opens, and on that page itself
 * the link simply says so.
 */
export default function Window({
  label,
  title,
  close,
  className,
  card,
  name,
  href,
  children,
}: {
  label: ReactNode;
  title: string;
  close: string;
  className?: string;
  /** A class for the card itself, where it needs its own measure. */
  card?: string;
  /** What a screen reader calls the button, where its words alone would not say. */
  name?: string;
  /** A page of the house that says the same as the window. */
  href?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const here = (usePathname() ?? "/").replace(/\/+$/, "") === href?.replace(/\/+$/, "");
  const openInstead = (e: MouseEvent<HTMLAnchorElement>) => {
    if (here || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !ref.current?.showModal) return;
    e.preventDefault();
    /* Safari does not focus a link on a press, and on closing the focus goes back to whatever had it. */
    e.currentTarget.focus({ preventScroll: true });
    ref.current.showModal();
  };
  return (
    <>
      {href ? (
        <a href={at(href)} className={className} aria-haspopup={here ? undefined : "dialog"} aria-current={here ? "page" : undefined} aria-label={name} title={name} onClick={openInstead}>
          {label}
        </a>
      ) : (
        <button type="button" className={className} aria-haspopup="dialog" aria-label={name} title={name} onClick={() => ref.current?.showModal()}>
          {label}
        </button>
      )}
      <dialog
        ref={ref}
        className={card ? `window ${card}` : "window"}
        aria-labelledby={id}
        onClick={(e) => {
          const t = e.target as HTMLElement;
          if (t === ref.current || t.closest("a")) ref.current?.close();
        }}
      >
        <div className="window-inner">
          <div className="window-head">
            <h2 id={id}>{title}</h2>
            <button type="button" className="quiet" onClick={() => ref.current?.close()}>
              {close}
            </button>
          </div>
          {children}
          <CardTop more={site.ui.moreBelow} top={site.ui.toTopOfCard} />
        </div>
      </dialog>
    </>
  );
}
