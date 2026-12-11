"use client";

import { useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

/*
 * The card on the way out. A link marked `data-leave` inside this component leads out of the house. Pressing it
 * opens one card first: where the door leads, with "Go" (the real link) and "Stay".
 *
 * It is the browser's own dialog: Escape closes it, and the keyboard goes back to the link that was pressed.
 * Without JavaScript, and for a press that asks for a new tab or window, the link is a plain link and goes
 * straight there. The card keeps nothing and sends nothing.
 */

interface Words {
  title: string;
  line: string;
  note: string;
  go: string;
  stay: string;
}

interface Door {
  href: string;
  label: string;
  host: string;
}

export default function Leave({ words, children }: { words: Words; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const go = useRef<HTMLAnchorElement>(null);
  const id = useId();
  const [door, setDoor] = useState<Door | null>(null);

  function press(e: MouseEvent<HTMLDivElement>) {
    const a = (e.target as Element | null)?.closest?.("a[data-leave]") as HTMLAnchorElement | null;
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    let host = "";
    try {
      host = new URL(a.href).host.replace(/^www\./, "");
    } catch {
      /* An address the browser cannot read is shown as it is written. */
      host = a.getAttribute("href") ?? "";
    }
    /* The card is filled in before it opens, so "Go" is a real link by the time the keyboard lands on it. */
    flushSync(() => setDoor({ href: a.href, label: a.dataset.leave || a.textContent || host, host }));
    ref.current?.showModal();
    go.current?.focus();
  }

  const close = () => ref.current?.close();

  return (
    <div onClick={press}>
      {children}
      <dialog
        ref={ref}
        className="window leave"
        aria-labelledby={id}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
      >
        <div className="window-inner">
          <h2 id={id} className="leave-title">
            {words.title}
          </h2>
          <p className="leave-line">
            {words.line} <b>{door?.label}</b>
            {door?.host ? <span className="leave-host"> ({door.host})</span> : null}.
          </p>
          <p className="note">{words.note}</p>
          <p className="actions leave-actions">
            <a ref={go} className="button" href={door?.href} rel="noopener noreferrer" onClick={close}>
              {words.go}
            </a>
            <button type="button" className="quiet" onClick={close}>
              {words.stay}
            </button>
          </p>
        </div>
      </dialog>
    </div>
  );
}
