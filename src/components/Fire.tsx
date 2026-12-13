"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { site } from "@/data/site";
import type { Kind, Paint, Stage } from "@/fires/stage";
import { at } from "@/util/base";

/*
 * A room's real thing, at the top of its page: the desk, built in code and lit,
 * with the room's own plan drawn on the floor round it. Scrolling moves the
 * view from one stop to the next; each stop is ordinary page content beside
 * it (or over its foot, on a phone), with a door further down the room. The
 * picture is a picture of that list, and is hidden from screen readers.
 *
 * It shows only where the walk on the front door would: the heat is not Low,
 * the visitor has not asked for less motion or to save data, and the browser
 * draws in 3D without trouble (the head script marks this `data-walk`).
 * Otherwise, and the moment anything goes wrong or runs slow, the drawing in
 * chalk stays, still and complete.
 *
 * Drafting to reality. The drawing is there at the first paint. When the real
 * thing is ready, the page plays one short thing by itself, once: the drawing
 * gives way to the same thing drawn the way a drafting program draws a model
 * (its edges in chalk, on the page's ground), and the real thing comes up
 * through that drawing until only it is left. It does not hold up the first
 * paint, and it never plays at Low heat or for a visitor who asks for less
 * motion (the drawing is then the whole of it, as before). If the thing cannot
 * be built, or the device cannot keep up, the drawing simply stays.
 *
 * It keeps nothing. It reads the scheme and the heat from the page. The one
 * picture it asks for is this site's own: Erkan's mark, for the sign on the wall.
 */

/* How long the drawing takes to give way to the drafting, and the drafting to the real thing, in milliseconds. */
const HANDOVER = 650;
const DRAFTING = 1900;

const root = () => document.documentElement;

function readPaint(): Paint {
  const css = getComputedStyle(root());
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    ground: v("--ground"),
    surface: v("--surface"),
    ink: v("--ink"),
    inkSoft: v("--ink-soft"),
    inkNote: v("--ink-note"),
    flame: v("--flame"),
    pilot: v("--pilot"),
    night: root().dataset.scheme !== "newyork",
    high: root().dataset.heat === "high",
  };
}

export default function Fire({ kind, name, children }: { kind: Kind; name: string; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = stage.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const d = root().dataset;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 62rem)");
    const saving = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    const section = el.closest(".scene");

    let thing: Stage | null = null;
    let loading = false;
    /* Once something has gone wrong, the drawing stays for the rest of this visit. */
    let gone = false;
    let t = 0;
    let goal = 0;
    let frame = 0;
    let last = 0;
    let slow = 0;
    let seen = true;
    let anchors: number[] = [0];
    /* The drafting: when it began (0 before it has), and whether it is still under way. Once per page. */
    let drafted = false;
    let draftFrom = 0;
    let draftSlow = 0;
    /* The real thing is ready, but the stage is out of sight (below the words, on a phone): the drawing waits there. */
    let waiting = false;

    const wants = () => !gone && !saving && d.heat !== "low" && !still.matches;

    /* The drafting is over (or will not play): the real thing alone. */
    function settle() {
      draftFrom = 0;
      thing?.draft(0);
      el?.classList.remove("is-drafting");
    }

    /* The drafting plays from now: the drawing gives way to it (the stylesheet), and the real thing comes up through it (tick). */
    function begin() {
      waiting = false;
      if (!thing || !el) return;
      draftFrom = performance.now();
      draftSlow = 0;
      el.classList.add("is-drafting", "is-live");
      thing.draw(t);
      last = 0;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    }

    function off() {
      /* The page goes back to its still layout: the drawing, whole, under the room's name. */
      delete d.walk;
      waiting = false;
      settle();
      el?.classList.remove("is-live");
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function leave() {
      gone = true;
      off();
      thing?.dispose();
      thing = null;
    }

    /* Where each stop's words sit on the page: the scroll position at which the view rests there. */
    function measure() {
      const y = window.scrollY;
      const bar = document.querySelector(".bar")?.getBoundingClientRect().height ?? 0;
      const stops = Array.from(section?.querySelectorAll<HTMLElement>(".scene-stop") ?? []);
      let first = 0;
      if (narrow.matches) {
        const head = section?.querySelector(".scene-head");
        if (head) first = Math.max(0, head.getBoundingClientRect().bottom + y - bar);
      }
      anchors = [first];
      for (const s of stops) anchors.push(Math.max(anchors[anchors.length - 1] + 1, s.getBoundingClientRect().top + y - bar));
      /* A thing with no stops is seen from afar and then from nearer, over one screen of scrolling. */
      if (!stops.length) anchors.push(first + Math.max(1, el?.getBoundingClientRect().height ?? 1));
    }

    function progress() {
      const y = window.scrollY;
      if (y <= anchors[0]) return 0;
      for (let k = 0; k < anchors.length - 1; k += 1) {
        if (y < anchors[k + 1]) return k + (y - anchors[k]) / (anchors[k + 1] - anchors[k]);
      }
      return anchors.length - 1;
    }

    function size() {
      if (!thing || !el) return;
      const r = el.getBoundingClientRect();
      thing.size(r.width, r.height, narrow.matches);
    }

    function tick(now: number) {
      frame = 0;
      if (!thing) return;
      const dt = last ? Math.min(now - last, 100) : 16;
      last = now;
      t += (goal - t) * (1 - Math.exp(-dt / 120));
      if (Math.abs(goal - t) < 0.0004) t = goal;
      /* The drafting, by the clock: a slow device skips steps of it rather than drawing it slower. */
      let drafting = false;
      if (draftFrom) {
        const k = 1 - (now - draftFrom - HANDOVER) / DRAFTING;
        if (k <= 0) settle();
        else {
          thing.draft(Math.min(1, k));
          drafting = true;
        }
      }
      if (seen && !document.hidden) {
        thing.draw(t);
        if (drafting) {
          /* A device that cannot play the drafting smoothly is shown the real thing at once. */
          draftSlow = dt > 55 ? draftSlow + dt : Math.max(0, draftSlow - dt);
          if (draftSlow > 1200) settle();
        } else {
          /* Two seconds of slow frames: this device has enough to do. The drawing stays. */
          slow = dt > 55 ? slow + dt : Math.max(0, slow - dt);
          if (slow > 2000) return leave();
        }
      }
      if (t !== goal || drafting || draftFrom) frame = requestAnimationFrame(tick);
      else last = 0;
    }

    function kick() {
      if (!frame && thing && d.walk !== undefined && el?.classList.contains("is-live")) frame = requestAnimationFrame(tick);
    }

    function onScroll() {
      goal = progress();
      kick();
    }

    async function start() {
      if (thing || loading || !wants()) return;
      loading = true;
      try {
        const hand = getComputedStyle(root()).getPropertyValue("--font-hand-face").trim() || "cursive";
        const fonts = document.fonts
          ? Promise.race([document.fonts.load(`28px ${hand}`), new Promise((r) => setTimeout(r, 1500))])
          : Promise.resolve();
        /* Erkan's mark, this site's own picture of it, for the sign on the wall. If it does not come, the wall is bare. */
        const picture = new Image();
        picture.decoding = "async";
        picture.src = at(site.markPicture.clear);
        const sign = Promise.race([picture.decode().then(() => picture), new Promise<null>((r) => setTimeout(() => r(null), 2500))]).catch(() => null);
        const [{ build }, , mark] = await Promise.all([import("@/fires/stage"), fonts, sign]);
        if (!wants() || !cv) return;
        thing = build(cv, kind, { name, sign: mark }, hand, readPaint());
      } catch {
        leave();
        return;
      } finally {
        loading = false;
      }
      cv.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        leave();
      });
      size();
      measure();
      goal = t = progress();
      /*
       * The first picture is the drafting. Where the stage is in sight, the drafting plays from here. Where it is
       * not yet (on a phone the words come first), the drawing stays until the stage comes into sight, and the
       * drafting plays then. A hidden tab is shown the real thing at once.
       */
      if (!drafted && !document.hidden) {
        drafted = true;
        thing.draft(1);
        if (seen) begin();
        else waiting = true;
        return;
      }
      thing.draw(t);
      el?.classList.add("is-live");
    }

    function sync() {
      if (wants()) {
        d.walk = "";
        if (thing) {
          /* While the drafting waits for the stage to come into sight, the drawing stays. */
          if (!waiting) el?.classList.add("is-live");
          thing.paint(readPaint());
          size();
          measure();
          goal = t = progress();
          if (seen) thing.draw(t);
        } else void start();
      } else off();
    }

    const watch = new MutationObserver(() => requestAnimationFrame(sync));
    watch.observe(root(), { attributes: true, attributeFilter: ["data-scheme", "data-heat"] });

    const resize = new ResizeObserver(() => {
      size();
      measure();
      goal = t = progress();
      if (thing && seen) thing.draw(t);
    });
    resize.observe(el);
    resize.observe(document.body);

    /* Nothing is drawn while the stage is out of sight or the tab is hidden. */
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && waiting) begin();
      else if (seen) kick();
    });
    view.observe(el);
    const shown = () => {
      if (!document.hidden) kick();
    };

    /* Tabbing to a stop's door brings the view to that stop. */
    const focus = (e: FocusEvent) => {
      const stop = (e.target as Element | null)?.closest?.(".scene-stop");
      if (!stop || !thing || d.walk === undefined || !el.classList.contains("is-live")) return;
      const i = Array.from(section?.querySelectorAll(".scene-stop") ?? []).indexOf(stop) + 1;
      if (anchors[i] !== undefined && Math.abs(window.scrollY - anchors[i]) > 2) window.scrollTo({ top: anchors[i], behavior: "smooth" });
    };

    /*
     * The clock on the wall tells New York time, and a picture is drawn only when something asks for one. So,
     * once a minute, while the thing is in sight, one picture is drawn: the minute hand steps, and nothing else moves.
     */
    let minute = Math.floor(Date.now() / 60000);
    const clock = setInterval(() => {
      const m = Math.floor(Date.now() / 60000);
      if (m === minute) return;
      minute = m;
      if (thing && seen && !document.hidden && d.walk !== undefined && el.classList.contains("is-live")) thing.draw(t);
    }, 5000);

    still.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", shown);
    document.addEventListener("focusin", focus);

    if (d.walk !== undefined && wants()) void start();
    else if (d.walk !== undefined) off();

    return () => {
      watch.disconnect();
      resize.disconnect();
      view.disconnect();
      still.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", shown);
      document.removeEventListener("focusin", focus);
      cancelAnimationFrame(frame);
      clearInterval(clock);
      thing?.dispose();
      thing = null;
    };
  }, [kind, name]);

  return (
    <div className="scene-stage" ref={stage}>
      <div className="scene-still">{children}</div>
      <canvas ref={canvas} className="scene-canvas" aria-hidden="true" />
    </div>
  );
}
