"use client";

import { useId, useRef, type ReactNode } from "react";

/*
 * A window that opens over the page: the browser's own dialog. The words
 * inside it arrive ready-made from the server. Pressing a link inside it, the
 * dark around it, or Escape closes it.
 */
export default function Window({
  label,
  title,
  close,
  className,
  children,
}: {
  label: ReactNode;
  title: string;
  close: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={ref}
        className="window"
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
        </div>
      </dialog>
    </>
  );
}
