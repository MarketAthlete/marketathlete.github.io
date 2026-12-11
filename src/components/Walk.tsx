"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { rooms } from "@/data/rooms";
import { site } from "@/data/site";
import { labels, letterbox, type PlanRoom } from "@/plan/geometry";
import type { FloorWord, Paint, Walk as House } from "@/walk/scene";
import Plan from "./Plan";

/*
 * The walk on the first screen: the plan stands up as a house, and scrolling
 * walks through it, room by room. The rooms themselves are the list beside
 * it (or over it, on a phone): the walk is a picture of where that list is.
 *
 * It walks only when the device can: the heat is not Low, the visitor has not
 * asked for less motion, the device has not asked to save data, and the
 * browser draws in 3D without trouble. Otherwise, and the moment anything
 * goes wrong, the plan stays, still, exactly as it always was. The small
 * script in the layout marks the page `data-walk` before the first paint, so
 * the page arrives laid out for the walk and does not jump.
 *
 * It keeps nothing. It reads the scheme and the heat from the page, as the
 * rest of the house does.
 */

const root = () => document.documentElement;

/* The words written on the floor: the plan's own, where the plan writes them. */
function floorWords(): FloorWord[] {
  const out: FloorWord[] = [];
  for (const r of rooms) {
    if (r.id === "letterbox") {
      out.push({ text: r.name, x: letterbox.x + letterbox.w + 10, y: letterbox.y + 16, size: 21, tone: "note" });
      continue;
    }
    if (!(r.id in labels)) continue;
    const l = labels[r.id as PlanRoom];
    out.push({ text: r.name, x: l.x, y: l.y, size: r.id === "pantry" || r.id === "shoutouts" ? 21 : 28, tone: "ink" });
    if (r.kept) out.push({ text: site.ui.kept, x: l.x, y: l.y + 28, size: 21, tone: "note" });
    if (r.id === "pantry") out.push({ text: site.ui.lost, x: l.x, y: l.y - 22, size: 21, tone: "flame" });
  }
  return out;
}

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

const kept = Object.fromEntries(rooms.filter((r) => r.kept).map((r) => [r.id, true])) as Partial<Record<PlanRoom, boolean>>;

/** How long the house takes to stand up, once, when the visitor first comes in. */
const RISE = 2600;

export default function Walk({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = stage.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const d = root().dataset;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 62rem)");
    const saving = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

    let house: House | null = null;
    let loading = false;
    /* Once something has gone wrong, the plan stays for the rest of this visit. */
    let gone = false;
    let t = 0;
    let goal = 0;
    let rise = 0;
    let rising = false;
    let risen = false;
    let frame = 0;
    let last = 0;
    let slow = 0;
    let seen = true;
    let anchors: number[] = [0];

    const wants = () => !gone && !saving && d.heat !== "low" && !still.matches;

    function off() {
      delete d.walk;
      el?.classList.remove("is-live");
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function leave() {
      gone = true;
      off();
      house?.dispose();
      house = null;
    }

    /* Where each room's words sit on the page: the scroll position at which the walk is in that room. */
    function measure() {
      const y = window.scrollY;
      const bar = document.querySelector(".bar")?.getBoundingClientRect().height ?? 0;
      const stops = Array.from(document.querySelectorAll<HTMLElement>(".walk-stop"));
      let first = 0;
      if (narrow.matches) {
        const door = document.querySelector(".walk-door");
        if (door) first = Math.max(0, door.getBoundingClientRect().bottom + y - bar);
      }
      anchors = [first];
      for (const s of stops) anchors.push(Math.max(anchors[anchors.length - 1] + 1, s.getBoundingClientRect().top + y - bar));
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
      if (!house || !el) return;
      const r = el.getBoundingClientRect();
      house.size(r.width, r.height, narrow.matches);
    }

    let away = false;
    function draw() {
      if (!house || !el) return;
      house.draw(t, rise);
      const [x, y] = house.where(t, rise);
      dot.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      /* At the front door the whole house is in view; the small plan comes once the visitor is inside. */
      if (away !== t > 0.4) {
        away = t > 0.4;
        el.toggleAttribute("data-inside", away);
      }
    }

    function tick(now: number) {
      frame = 0;
      if (!house) return;
      const dt = last ? Math.min(now - last, 100) : 16;
      last = now;
      if (rising) {
        rise = Math.min(1, rise + dt / RISE);
        if (rise >= 1) {
          rising = false;
          risen = true;
        }
      }
      t += (goal - t) * (1 - Math.exp(-dt / 110));
      if (Math.abs(goal - t) < 0.0004) t = goal;
      if (seen && !document.hidden) {
        draw();
        /* Two seconds of slow frames: this device has enough to do. The plan stays. */
        slow = dt > 55 ? slow + dt : Math.max(0, slow - dt);
        if (slow > 2000) return leave();
      }
      if (rising || t !== goal) frame = requestAnimationFrame(tick);
      else last = 0;
    }

    function kick() {
      if (!frame && house && d.walk !== undefined) frame = requestAnimationFrame(tick);
    }

    /* The one thing the walk plays by itself: the house stands up, once, when the visitor is in. */
    function maybeRise() {
      if (!house || risen || rising || !("arrived" in d) || !seen) return;
      rising = true;
      kick();
    }

    function onScroll() {
      goal = progress();
      if (!risen && goal > 0.02) {
        rise = 1;
        rising = false;
        risen = true;
      }
      kick();
    }

    async function start() {
      if (house || loading || !wants()) return;
      loading = true;
      try {
        const hand = getComputedStyle(root()).getPropertyValue("--font-hand-face").trim() || "cursive";
        const fonts = document.fonts
          ? Promise.race([document.fonts.load(`28px ${hand}`), new Promise((r) => setTimeout(r, 1500))])
          : Promise.resolve();
        const [{ build }] = await Promise.all([import("@/walk/scene"), fonts]);
        if (!wants() || !cv) return;
        house = build(cv, floorWords(), kept, hand, readPaint());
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
      if (goal > 0.02) {
        rise = 1;
        risen = true;
      }
      draw();
      /* The first picture is drawn: show it, and let the still plan step back. */
      el?.classList.add("is-live");
      maybeRise();
    }

    function sync() {
      if (wants()) {
        d.walk = "";
        if (house) {
          el?.classList.add("is-live");
          house.paint(readPaint());
          size();
          measure();
          goal = t = progress();
          draw();
          maybeRise();
        } else void start();
      } else off();
    }

    const watch = new MutationObserver((changes) => {
      if (changes.some((c) => c.attributeName === "data-arrived")) maybeRise();
      if (changes.some((c) => c.attributeName === "data-scheme" || c.attributeName === "data-heat")) {
        /* Read the colours after the page has taken the new scheme. */
        requestAnimationFrame(sync);
      }
    });
    watch.observe(root(), { attributes: true, attributeFilter: ["data-scheme", "data-heat", "data-arrived"] });

    const resize = new ResizeObserver(() => {
      size();
      measure();
      goal = t = progress();
      if (house) draw();
    });
    resize.observe(el);
    resize.observe(document.body);

    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) {
        maybeRise();
        kick();
      }
    });
    view.observe(el);

    const shown = () => {
      if (!document.hidden) kick();
    };

    /* Tabbing to a room's door brings the walk to that room, not to somewhere between two. */
    const focus = (e: FocusEvent) => {
      const stop = (e.target as Element | null)?.closest?.(".walk-stop");
      if (!stop || !house || d.walk === undefined) return;
      const i = Array.from(document.querySelectorAll(".walk-stop")).indexOf(stop) + 1;
      if (anchors[i] !== undefined && Math.abs(window.scrollY - anchors[i]) > 2) {
        window.scrollTo({ top: anchors[i], behavior: "smooth" });
      }
    };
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
      house?.dispose();
      house = null;
    };
  }, []);

  return (
    <div className="walk-stage" ref={stage}>
      <div className="walk-still">{children}</div>
      <canvas ref={canvas} className="walk-canvas" aria-hidden="true" />
      <a className="walk-map" href="#rooms" data-plan="" aria-label={site.ui.openPlan}>
        <Plan here={null} size="mini" uid="walk-map" still />
        <svg className="walk-map-here" viewBox="0 0 1200 760" aria-hidden="true">
          <g ref={dot} transform="translate(550 730)">
            <circle className="plan-here-ring" r="44" />
            <circle className="plan-here-dot" r="20" />
          </g>
        </svg>
      </a>
    </div>
  );
}
