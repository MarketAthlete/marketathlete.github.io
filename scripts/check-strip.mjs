/*
 * Does the strip at the foot of the screen say, at each end, when there is more of it that way?
 *
 * Where the strip is wider than the screen it moves sideways, and a small button shows at each end while there is
 * more of the strip on that side (src/components/SillStrip.tsx). On 12 December 2026 the house had only the
 * right-hand one: once the strip had been moved along, nothing said there was more back to the left. This check
 * keeps that from coming back.
 *
 * It opens the built house in a headless browser at five widths, in both schemes, with motion allowed and with less
 * motion, and moves the strip every way a visitor can: by the right-hand button, by the wheel, by the keyboard (Tab
 * along its doors), to its end, and back by the left-hand button. After each it asks which buttons show. Where the
 * whole strip fits, neither may show.
 *
 *   npm run build && node scripts/serve-out.mjs 4188 &
 *   NODE_PATH=/path/to/a/node_modules/with/playwright node scripts/check-strip.mjs http://127.0.0.1:4188
 *
 * Playwright is not one of this house's packages: point NODE_PATH at a folder that has it. It goes nowhere but the
 * address it is given, keeps nothing, and exits with 1 if any step is wrong.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

/* Found the way Node finds any package, NODE_PATH included. */
const pw = await import(createRequire(import.meta.url).resolve("playwright"));
const { chromium } = pw.chromium ? pw : pw.default;

const base = (process.argv[2] || "http://127.0.0.1:4188").replace(/\/$/, "");
/* The board by the door opens over the strip on a first visit. This check is a visitor who has seen it, in the round
   the house is on now (src/data/remembers.ts), so raising the round never stops the check. */
const seen = /welcomeRound = "([^"]+)"/.exec(readFileSync(new URL("../src/data/remembers.ts", import.meta.url), "utf8"))[1];
const widths = [1280, 1100, 900, 768, 390];
let failed = 0;
let passed = 0;

function expect(where, step, got, want) {
  const ok = got.l === want.l && got.r === want.r;
  if (ok) passed += 1;
  else {
    failed += 1;
    console.log(`FAIL  ${where}: ${step}: left ${got.l ? "shown" : "hidden"}, right ${got.r ? "shown" : "hidden"}; wanted left ${want.l ? "shown" : "hidden"}, right ${want.r ? "shown" : "hidden"} (at ${got.at} of ${got.max})`);
  }
}

(async () => {
  const browser = await chromium.launch();
  for (const scheme of ["asia", "newyork"]) {
    for (const motion of ["no-preference", "reduce"]) {
      for (const w of widths) {
        const where = `${w} wide, ${scheme}, ${motion === "reduce" ? "less motion" : "motion allowed"}`;
        const context = await browser.newContext({ viewport: { width: w, height: 800 }, reducedMotion: motion });
        await context.addInitScript(([s, round]) => {
          try {
            localStorage.setItem("marketathlete-scheme", s);
            localStorage.setItem("marketathlete-heat", "medium");
            localStorage.setItem("marketathlete-welcome", round);
          } catch {}
        }, [scheme, seen]);
        const page = await context.newPage();
        await page.goto(`${base}/`, { waitUntil: "networkidle" });
        await page.waitForTimeout(400);
        const ends = () =>
          page.evaluate(() => {
            const s = document.querySelector(".sill-inner");
            const shown = (sel) => {
              const b = document.querySelector(sel);
              return !!b && !b.hidden && getComputedStyle(b).display !== "none";
            };
            return { l: shown(".sill-more-l"), r: shown(".sill-more-r"), at: Math.round(s.scrollLeft), max: s.scrollWidth - s.clientWidth };
          });
        const settle = () => page.waitForTimeout(motion === "reduce" ? 250 : 900);
        const start = await ends();
        if (start.max <= 2) {
          expect(where, "the whole strip fits", start, { l: false, r: false });
          await context.close();
          continue;
        }
        expect(where, "as the page arrives", start, { l: false, r: true });
        // By the right-hand button.
        await page.click(".sill-more-r");
        await settle();
        const one = await ends();
        expect(where, "after the right-hand button", one, { l: true, r: one.at < one.max - 2 });
        // To the end, and back by the left-hand button until the start.
        await page.evaluate(() => {
          const s = document.querySelector(".sill-inner");
          s.scrollLeft = s.scrollWidth;
        });
        await settle();
        expect(where, "at the end", await ends(), { l: true, r: false });
        for (let i = 0; i < 12 && (await ends()).l; i++) {
          await page.click(".sill-more-l");
          await settle();
        }
        expect(where, "back at the start by the left-hand button", await ends(), { l: false, r: true });
        // By the wheel.
        const box = await page.locator(".sill-inner").boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.wheel(240, 0);
        await settle();
        const wheel = await ends();
        expect(where, "after the wheel", wheel, { l: true, r: wheel.at < wheel.max - 2 });
        // By the keyboard: Tab along the strip's doors to its last one, which must not sit under a button.
        await page.evaluate(() => {
          document.querySelector(".sill-inner").scrollLeft = 0;
          const doors = document.querySelectorAll(".sill-inner a[href], .sill-inner button");
          window.__last = doors[doors.length - 1];
          doors[0].focus();
        });
        await settle();
        for (let i = 0; i < 20 && !(await page.evaluate(() => document.activeElement === window.__last)); i++) await page.keyboard.press("Tab");
        await settle();
        const keys = await ends();
        expect(where, "after Tab to the strip's last door", keys, { l: true, r: keys.at < keys.max - 2 });
        const clear = await page.evaluate(() => {
          const d = window.__last.getBoundingClientRect();
          const r = document.querySelector(".sill-more-r");
          if (r.hidden) return true;
          return d.right <= r.getBoundingClientRect().left + 1;
        });
        if (clear) passed += 1;
        else {
          failed += 1;
          console.log(`FAIL  ${where}: the last door, reached by the keyboard, sits under the right-hand button`);
        }
        await context.close();
      }
    }
  }
  await browser.close();
  console.log(failed ? `\n${failed} step(s) wrong, ${passed} right.` : `ok    the strip says, at each end, when there is more of it that way: ${passed} steps right, at ${widths.join(", ")} wide, both schemes, with motion and with less.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
