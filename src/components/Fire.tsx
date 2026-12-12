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
 * It keeps nothing. It reads the scheme and the heat from the page. The one
 * picture it asks for is this site's own: Erkan's mark, for the sign on the wall.
 */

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

    const wants = () => !gone && !saving && d.heat !== "low" && !still.matches;

    function off() {
      /* The page goes back to its still layout: the drawing, whole, under the room's name. */
      delete d.walk;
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
      if (seen && !document.hidden) {
        thing.draw(t);
        /* Two seconds of slow frames: this device has enough to do. The drawing stays. */
        slow = dt > 55 ? slow + dt : Math.max(0, slow - dt);
        if (slow > 2000) return leave();
      }
      if (t !== goal) frame = requestAnimationFrame(tick);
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
      thing.draw(t);
      /* The first picture is drawn: show it, and let the drawing step back. */
      el?.classList.add("is-live");
    }

    function sync() {
      if (wants()) {
        d.walk = "";
        if (thing) {
          el?.classList.add("is-live");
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
      if (seen) kick();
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
