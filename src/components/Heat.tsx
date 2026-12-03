"use client";

import { useEffect, useRef } from "react";

/*
 * What High heat adds: a few embers rising from the foot of the page, and
 * chalk dust under the pointer. It draws only when the heat is High, never
 * under reduced motion, and it stops itself if the device cannot keep up.
 * It reads nothing and keeps nothing.
 */
export default function Heat({ ember, chalk }: { ember: string; chalk: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; dust: boolean };
    let parts: P[] = [];
    let frame = 0;
    let last = 0;
    let slow = 0;
    let running = false;

    const size = () => {
      const k = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * k;
      canvas.height = window.innerHeight * k;
      ctx.setTransform(k, 0, 0, k, 0, 0);
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 60);
      last = now;
      slow = dt > 40 ? slow + dt : Math.max(0, slow - dt);
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const want = w < 700 ? 9 : 26;
      if (parts.filter((p) => !p.dust).length < want && Math.random() < 0.12) {
        const max = 5200 + Math.random() * 4200;
        parts.push({ x: Math.random() * w, y: h + 8, vx: (Math.random() - 0.5) * 0.012, vy: -(0.018 + Math.random() * 0.03), life: max, max, r: 0.8 + Math.random() * 1.6, dust: false });
      }
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.life -= dt;
        p.x += (p.vx + (p.dust ? 0 : Math.sin((p.life + p.max) / 900) * 0.008)) * dt;
        p.y += p.vy * dt;
        if (p.dust) p.vy += 0.00006 * dt;
        const a = Math.max(0, p.life / p.max);
        ctx.globalAlpha = p.dust ? a * 0.55 : Math.min(1, a * 1.6) * 0.7;
        ctx.fillStyle = p.dust ? chalk : ember;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      /* Two seconds of slow frames: the device has enough to do. Stop quietly. */
      if (slow > 2000) return stop();
      frame = requestAnimationFrame(tick);
    };

    const dust = (e: PointerEvent) => {
      if (!running || e.pointerType === "touch" || parts.length > 90) return;
      const max = 520 + Math.random() * 380;
      parts.push({ x: e.clientX + (Math.random() - 0.5) * 8, y: e.clientY + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 0.03, vy: 0.004, life: max, max, r: 0.6 + Math.random() * 1.1, dust: true });
    };

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
      parts = [];
      ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }

    const sync = () => {
      const on = document.documentElement.dataset.heat === "high" && !still.matches;
      if (on && !running) {
        running = true;
        slow = 0;
        size();
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!on && running) stop();
    };

    const watch = new MutationObserver(sync);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-heat"] });
    still.addEventListener("change", sync);
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", dust, { passive: true });
    sync();
    return () => {
      stop();
      watch.disconnect();
      still.removeEventListener("change", sync);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", dust);
    };
  }, [ember, chalk]);

  return <canvas ref={ref} className="heat" aria-hidden="true" />;
}
