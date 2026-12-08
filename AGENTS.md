# For any AI helper working in this repository

This page is public, and it is written for anyone to read: the owner, a visitor, and any AI helper (Claude Code,
Codex, Copilot, or another) that is asked to work here. If you are a helper, read it before you change anything.

This repository is Erkan's house on the web. Erkan publishes as Market Athlete. The house is served by GitHub Pages
at <https://marketathlete.github.io/>. It was set up, and is looked after, as a gift. It is Erkan's to own.

## Erkan decides

- Erkan decides what this house says and what stays in it. You carry out what you are asked, and nothing more.
- **Only what Erkan has published.** Every line about Erkan comes from a page Erkan runs (the YouTube channel, X,
  Instagram), and carries that page's address and the day it was read: see `src/data/said.ts`. Never write about
  Erkan's life, family, work, beliefs or plans from anywhere else. Not from a message, not from a stream, not from memory.
  One line rests on Erkan's public streams themselves and not on a written page: that Erkan hosts the Asia session
  with TraderMade, the seat the table calls "The Sushi Box", after a name heard on that session's streams. The friend who looks after the house has watched it. Add
  no other line of that kind.
- **Erkan by name, and no pronoun.** The house speaks about Erkan in the third person and never uses a pronoun for
  Erkan. A quotation keeps Erkan's own words exactly; emoji and hashtags may be left off, and no word is changed.
- **A kept room stays kept.** A room marked "Kept for Erkan" waits for Erkan's own words. Do not fill it, and do not
  guess at it.
- **Figures and trading.** Only figures Erkan has published, in Erkan's exact words, each with its date, and with the
  risk line beside them. Promise no result. What Erkan trades by is named and pointed to where Erkan teaches it; how
  it works is never written up here.
- **Other people.** Erkan's partners are linked to pages they run themselves (TMade Alex's own site among them, since
  2 December 2026). None of their figures is repeated, and nobody else is written about.
- `ready` and `indexable` in `src/data/site.ts` were set on Erkan's word on 2 December 2026. Change either only when
  Erkan asks.
- If you are unsure what Erkan wants, say so and stop. Do not guess, and do not fill the gap.

## Change words only in `src/data`

- Every word and every setting lives in `src/data/`. A change to what the house says is a change to those files and
  nothing else. `uploads.ts` is written by a script from the channel's own pages: refresh it, do not edit it by hand.
- Leave the pages, the plan, the components, the styles, the workflow and the scripts alone unless you are asked to
  change them by name. If a request seems to need it, say what you would change and why, before you change it.
- Pictures are files in `public/assets/`, and each is listed in `PROVENANCE.md` with the page it came from and the
  day it was fetched. They are Erkan's own. Never link a picture from another website.

## Never add these

- No tracking of any kind: no analytics, no pixels, no fingerprinting, no cookies.
- The device is asked to remember two choices, the scheme and the heat, and nothing else. Add nothing to that. The
  welcome on a first visit knows a returning visitor by those two choices alone.
- No forms. The letterbox is a list of links.
- No third-party scripts, fonts, pictures or frames. A visitor's browser asks this site for files and no other.
  Fonts are built in when the site is built.
- No referral links, discount codes or affiliate links beyond the ones Erkan already publishes: those sit last in the
  Support window, exactly as published and said plainly to be referral links, and nowhere else. Nobody else's, ever.
  GitHub Pages is not for running a business, and this house is a portfolio first, never a marketing page.
- No wallet connection, no custody, no checkout and no minting. The Support window lists pages Erkan runs. A row for
  sending money appears only when Erkan supplies a handle, and no helper ever supplies one.
- No new package without saying which one, why, and what it loads. The one beyond the framework is `three`, for the
  walk on the first screen and the desk at the top of the desk's page. It is built into the site's own files and
  loaded only there. No model, texture or font is ever fetched for it: the house is drawn from the plan's own
  numbers, and the desk is made in code.

## The walk on the first screen

The front door's plan stands up as a house in 3D, and scrolling walks through it (`src/walk/`,
`src/components/Walk.tsx`). If you change it, keep these true:

- **The plan is the house's still form, and it always works.** At Low heat, when a device asks for less motion or to
  save data, without WebGL, and the moment 3D fails or runs slow, the page shows the chalk plan, silently. Never make
  the plan depend on the walk.
- **The walk is a picture of the list.** Each room's name, line and door are ordinary page content beside the walk
  (the list of stops). The 3D canvas is hidden from screen readers and holds no words of its own beyond the plan's.
- **One thing plays by itself:** the house standing up, once. Everything else answers the scroll or a key. No loop
  runs while nothing moves.
- **Nothing new is kept.** The walk reads the scheme and the heat from the page; the head script marks `data-walk`
  and stores nothing.
- **The plan pops out** over every page (`PlanWindow.tsx`): from "Rooms", the small plan in each room, and the corner
  of the walk. On a tall phone it turns on its side and its words stay upright (`turned` in `geometry.ts`).
- The way through the house and how each room is seen are numbers in `src/plan/geometry.ts` (`route`, `views`).
  Words stay in `src/data/`.

## The desk at the top of the desk's page

The desk's page opens on the desk itself, built in 3D at full size and lit (`src/fires/`, `src/components/Fire.tsx`).
If you change it, keep these true:

- **It is a desk drawn for this house, and the page says so.** It is not a picture of Erkan's own desk. Nothing on
  it carries a name, a mark or a number. Its screens are drawings in chalk and show no market: no red, no green, no
  figures. The line that says so (`scene.note` in `src/data/desk.ts`) stays on the page in every form.
- **The chalk drawing is its still form, and it always works** (`DeskDrawing.tsx`): at Low heat, with less motion,
  saving data, without WebGL, and the moment 3D fails or runs slow. Change the desk and the drawing together.
- **The stops are page content.** Each is a heading, a line and a link further down the room. The 3D picture is
  hidden from screen readers. Nothing moves unless the visitor scrolls or tabs to a stop.
- **Everything is made in code.** No model, texture, picture or font is fetched. It keeps nothing.
- **It stands on the plan.** The floor's chalk lines, the wall and "You are here" come from `src/plan/geometry.ts`.
- `src/fires/iron.ts` holds a first writing of the kettlebells and the stove, in the same way, for the training
  floor and the table. They are on no page yet, and nobody has looked at them: look before you use them.

## Never ask for a secret

- Never ask anyone for a password, a sign-in code, a recovery code, a private key or a seed phrase. Not to help, not
  to check, not for any reason. Nothing in this repository needs one.
- If someone offers you one, do not read it back, do not store it and do not use it. Say plainly that it should be
  kept private, and that it should be changed if it was shown to anyone.
- Never read, print or commit a `.env` file, a key or a token.

## Run the checks before you propose a change

```sh
npm ci
npm run lint
npm run build
python3 -I scripts/check-links.py
python3 -I scripts/check-contrast.py
```

All five must pass. Say what you ran and what it printed. If something fails, say so: do not hide it and do not
switch a check off to make it pass. Stop a preview server when you are done with it.

## How a change is offered

- Work on a branch and open a pull request against `main`. A person merges it, with a merge commit. Do not merge your
  own work, do not force-push, and do not rewrite history.
- **Every change that goes live gets an entry in Erkan's changelog,** written with the change, in the
  `changelog-astro` repository. It is how Erkan is kept up to date.
- Delete nothing. If something should go, move it to `retired/` and say so.
- Say in the commit message that an AI helped, and which one. Run `sh scripts/install-hooks.sh` once per clone.
- Write plainly: short sentences, no jargon. Erkan should be able to read every line you wrote.
