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
  One sentence is here on a third footing: the table says that Erkan helps at the family's restaurant. No page of
  Erkan's says it. It is the decision of the friend who looks after the house, made on 11 December 2026 and marked
  so in `src/data/table.ts`, where a comment says which one line to delete: one word from Erkan takes it out. It
  names no restaurant, no person, no place and no menu. Add nothing to it, and write about the family nowhere else.
  One setting is on the same footing: the time of day in the strip at the foot of every page is told in Pacific
  time, by the decision of that friend made on 12 December 2026 and marked so in `src/data/site.ts` (`sill.time.own`),
  where a comment says which one line to delete. It names a time zone and nothing else, never where anyone lives.
  Two lines in the desk's "Where to watch" are on the same footing too, by that friend's word of 14 December 2026,
  each marked in `src/data/desk.ts` (`decided`, with `shown` to take it out): that Erkan hosts on Prop Firm Match TV,
  and that Erkan can be found on the Liquidity Lab's coaching calls, in Zarb's private Discord. Nothing from inside
  any Discord is ever written here: no detail of what happens there, no schedule, no price.
- **Erkan by name, and no pronoun.** The house speaks about Erkan in the third person and never uses a pronoun for
  Erkan. A quotation keeps Erkan's own words exactly; emoji and hashtags may be left off, and no word is changed.
- **A kept room stays kept.** A room marked "Kept for Erkan" waits for Erkan's own words. Do not fill it, and do not
  guess at it.
- **Figures and trading.** Only figures Erkan has published, in Erkan's exact words, each with its date, and with the
  risk line beside them. Promise no result. What Erkan trades by is named and pointed to where Erkan teaches it; how
  it works is never written up here.
- **Other people.** Erkan's partners are linked to pages they run themselves (a site a friend in the community made for TMade Alex
  is linked too, since 2 December 2026, and is called that, never TMade Alex's own). None of their figures is repeated, and nobody else is written about. Each has one place, in the
  coach's corner (`src/data/coaching.ts`): one line from a page that person runs, word for word, with the page and
  the day it was read; a small still of that page, cut off above any figure it gives; and links to pages that person
  runs. An address (an Instagram, say) is added only if it is on a page of that person's own, and says which, or if
  the friend who looks after the house gave it, and the page says so (Zarb's Instagram, 12 December 2026). Read the
  line and the address on their page yourself first. Nothing is copied from a page an address leads to. Shout-outs (a plain word for the room, not a quotation of
  anyone) is a room kept for Erkan, to use as Erkan likes: `src/data/shoutouts.ts`. Do not fill it.
- `ready` and `indexable` in `src/data/site.ts` were set on Erkan's word on 2 December 2026. Change either only when
  Erkan asks.
- If you are unsure what Erkan wants, say so and stop. Do not guess, and do not fill the gap.

## Change words only in `src/data`

- Every word and every setting lives in `src/data/`. A change to what the house says is a change to those files and
  nothing else. `uploads.ts` is written by a script from the channel's own pages: refresh it, do not edit it by hand.
- Leave the pages, the plan, the components, the styles, the workflow and the scripts alone unless you are asked to
  change them by name. If a request seems to need it, say what you would change and why, before you change it.
- Pictures are files in `public/assets/`, and each is listed in `PROVENANCE.md` with the page it came from and the
  day it was fetched. They are Erkan's own, except two stills of other people's pages (in the coach's corner) and
  the small icons in the bar (Tabler, MIT): `PROVENANCE.md` says so for each. Never link a picture from another
  website.
- Every small mark in the house, and the tab icon, is Erkan's mark with a clear ground. The mark on its black square
  is the sign in the story, by night. Never recolour, crop or move the mark.

## Never add these

- No tracking of any kind: no analytics, no pixels, no fingerprinting, no cookies. (The cookie in the corner of
  every page is a drawing. It opens the list of what the house keeps.)
- The device is asked to remember two choices, the scheme and the heat, and nothing else. Add nothing to that. The
  welcome on a first visit knows a returning visitor by those two choices alone. (The record of changes shares
  this address and keeps its own word, so each of the two shows its own welcome on a first visit there.) When the
  house may not remember, the welcome greets each visit once: the small script in `src/app/layout.tsx` tells a
  visit that is under way from what the browser itself knows, and keeps nothing to do it.
- **The list is the truth.** Everything kept on a device is listed in `src/data/remembers.ts` by its real name, and
  the cookie's card shows that list. If a change would keep anything new, put it on the list first, and say so.
  When a visitor asks the house not to remember, or the browser sends the Global Privacy Control signal, the
  house clears the list and keeps nothing again but that one answer. Only three files touch the browser's
  storage. The whole pattern: [`docs/THE-COOKIE.md`](./docs/THE-COOKIE.md).
- No forms. The letterbox is a list of links.
- No third-party scripts, fonts, pictures or frames. A visitor's browser asks this site for files and no other.
  Fonts are built in when the site is built.
- No referral links, discount codes or affiliate links beyond the ones Erkan already publishes: those sit in the
  Support list, exactly as published and said plainly to be referral links, and nowhere else. That one list
  (`src/data/support.ts`) is shown twice, as the Support window and as the page `/support/`, by one component. Nobody else's, ever.
  GitHub Pages is not for running a business, and this house is a portfolio first, never a marketing page.
- No wallet connection, no custody, no checkout and no minting. The Support window lists pages Erkan runs. Two
  places in it are kept, and say so plainly: a way to give straight from one's own wallet, until Erkan gives an
  address (it then goes in `supportHandle` in `src/data/site.ts`), and, last in the window, a code or a deal of
  Erkan's own, until Erkan publishes one. **No helper ever supplies, invents or guesses an address, a handle or a
  code.** The window takes no payment and holds nothing.
- No new package without saying which one, why, and what it loads. The one beyond the framework is `three`, for the
  walk on the first screen and the desk at the top of the desk's page. It is built into the site's own files and
  loaded only there. No model, texture or font is ever fetched for it: the house is drawn from the plan's own
  numbers, and the desk is made in code. The one picture the desk uses is this site's own file of Erkan's mark,
  for the sign on its wall.

## Where things are: the bar, the strip, and the way back up

The house shares its bones with two sister sites, so a visitor who knows one finds the way in the others. Each
keeps its own look. If you change any of this, keep the order.

- **The bar:** the mark and the name, then a pipe and the room the visitor is in; Rooms (the plan, popped out);
  Explore (Shout-outs and the pantry); GitHub (the home on GitHub, this site's source, what changed, the map, and
  Preview, which shows only when the build has published a preview: `earlier.preview.there`); the scheme and the
  heat; Support; and Contact straight after it. The words are in `src/data/site.ts` (`menus`). Each button has a
  small picture, a file copied from Tabler Icons (never Phosphor, which a sister site uses).
- **The bar's settings sit in drawers:** the scheme and the heat are each one button that says what is chosen, with
  a drawer of choices under it, so the room after the pipe is never cut off. "The house as it was" is always in the
  GitHub menu; Preview shows beside it only when a preview is published.
- **The strip that stays** at the foot of the screen, in this order: the cookie; the time of day, in the house's
  voice (Pacific time, New York's beside it, and which exchanges are open on their regular hours: `sill.time` in
  `site.ts`); Welcome; the pantry; What changed; the house as it was; Map; "Not financial advice"; GitHub (the cat,
  for Erkan's home there); Source (`</>`). Every door has a Tabler picture. Where it is wider than the screen it
  moves sideways, and a small button at each end shows while there is more of it that way (`SillStrip.tsx`;
  `scripts/check-strip.mjs` checks both).
- **How far down the page:** a line of flame along the bar's lower edge, and one word at the foot of the first
  screen until the page is first moved. Both only answer the visitor's own scrolling.
- **Back to the top:** a round button at the bottom right of the page, and one at the foot of every card or menu
  that scrolls, once it has been scrolled. Before that, such a card says "More below".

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
  the desk carries a name, a mark or a number. Its screens are drawings in chalk and show no market: no red, no
  green, no figures. The line that says so (`scene.note` in `src/data/desk.ts`) stays on the page in every form.
- **One thing hangs on the wall behind it: Erkan's mark, as a sign,** under the clock and over the screens, lit by
  night and unlit by morning (asked for by the friend who looks after the house, 12 December 2026). It is the
  site's own picture of the mark, used as it is: never redrawn, recoloured or moved, and its light is still. The
  chalk drawing shows the same sign in the same place.
- **The chalk drawing is its still form, and it always works** (`DeskDrawing.tsx`): at Low heat, with less motion,
  saving data, without WebGL, and the moment 3D fails or runs slow. Change the desk and the drawing together.
- **The stops are page content.** Each is a heading, a line and a link further down the room. The 3D picture is
  hidden from screen readers. Nothing moves unless the visitor scrolls or tabs to a stop, except the hands of the
  clock on the wall, which step once a minute so that it tells New York time.
- **Everything is made in code.** No model, texture or font is fetched, and no picture but the site's own file of
  Erkan's mark. It keeps nothing.
- **Drafting to reality, once.** As the 3D desk first appears, the chalk drawing gives way to the same desk drafted
  in chalk (its edges, on the page's ground), and the real desk comes up through it (`draft()` in
  `src/fires/stage.ts`, timed in `Fire.tsx`). It never plays where the 3D desk is not shown, and never holds up the
  first paint. If it cannot play smoothly it skips to the real desk.
- **The clock further down the room** (`SessionClock.tsx`) tells New York time to the second, with Erkan's mark at
  its middle, and wears a ring for each trading session in `desk.clock.sessions`. **Every hour there is the
  exchange's own,** read on its own page, with that page's own words in `says` and the day in `sources.readOn`, and
  the room shows them in a plain table. Each session is worked out in its exchange's own time zone
  (`src/util/markets.ts`), so it moves with that place's change of clocks: never write a New York offset by hand.
  Change an hour only from the exchange's page, and change its words and day with it. The colours are a key, not
  red against green. Its second hand and its seconds are left out at Low heat and where a visitor asks for less
  motion. Keep both clocks telling the real time.
- **It stands on the plan.** The floor's chalk lines, the wall and "You are here" come from `src/plan/geometry.ts`.
- `src/fires/iron.ts` holds a first writing of the kettlebells and the stove, in the same way, for the training
  floor and the table. They are on no page yet, and nobody has looked at them: look before you use them.

## The house as it was, and the preview

Nothing made for this house is thrown away. Every earlier version of it can still be opened, as it was on its day,
and the next version can be looked at before it goes live. Both are served from a folder at the house's own address.

- **An earlier version** is called a stop. It is built once, from one commit, for the folder `/earlier/<name>/`, and
  its built pages are kept on a branch of their own, `stop/<name>`. The deploy copies that branch into the site. It
  never builds a stop again. Each page of a stop carries one thin strip: "An earlier version, kept as it was on
  <day>. Back to today".
- **The list** is `src/data/earlier.ts`, oldest first, and the pantry shows it as a shelf ("The house as it was").
  The foot of every page leads there.
- **To keep a new one:** when a change a visitor would notice is about to go live, keep the version it replaces.
  `sh scripts/build-stop.sh <name> <commit> "<day>"` (the commit is `main` as it stands). Then, in
  `src/data/earlier.ts`, take `now: true` off that version and add the new one with `now: true`. The owner pushes
  the branch (`git push origin stop/<name>`) before the change is merged.
- **Choose the moment with care.** A stop shows that day's words again. Never keep a version that says something the
  house later took back or corrected: keep the version after the correction, or leave that moment out.
- **To put one away:** change its `open` to `false` in `src/data/earlier.ts`. That is the whole change. Its jar stays
  on the shelf with no link, its pages are no longer served, and its branch stays where it is. Nothing is deleted.
- **A stop is never built over.** A change to an earlier version is a new stop with a new name.
- **The preview.** If a branch named `preview` holds something `main` does not, the deploy also builds it and serves
  it at `/preview/`, with the strip "A preview: not live yet. Back to today", and the shelf shows it last, as
  "Coming". Merging `preview` into `main` is the publish. A preview that does not build never holds the live site
  back. Only the owner creates or pushes that branch.
- Search engines are asked not to list `/earlier/` or `/preview/` (`src/app/robots.ts`), and the sitemap leaves both
  out.
- To see the whole site on your own computer, earlier versions included: `npm run build`, then
  `sh scripts/bring-earlier.sh`, then the two checks.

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
sh scripts/bring-earlier.sh
python3 -I scripts/check-links.py
python3 -I scripts/check-contrast.py
python3 -I scripts/check-remembers.py
```

All seven must pass. Say what you ran and what it printed.

One more check opens the built house in a headless browser, so it needs Playwright, which is not one of this
house's packages (point `NODE_PATH` at a folder that has it). Run it after any change to the bar, the strip or the
foot: it moves the strip at the foot every way a visitor can and checks that a button shows at each end exactly
while there is more of the strip that way.

```sh
node scripts/serve-out.mjs 4188 &
NODE_PATH=/path/to/node_modules node scripts/check-strip.mjs http://127.0.0.1:4188
``` If something fails, say so: do not hide it and do not
switch a check off to make it pass. Stop a preview server when you are done with it.

## How a change is offered

- Work on a branch and open a pull request against `main`. A person merges it, with a merge commit. Do not merge your
  own work, do not force-push, and do not rewrite history.
- **Every change that goes live gets an entry in Erkan's changelog,** written with the change, in the
  `changelog-astro` repository. It is how Erkan is kept up to date.
- Delete nothing. If something should go, move it to `retired/` and say so.
- Say in the commit message that an AI helped, and which one. Run `sh scripts/install-hooks.sh` once per clone.
- Write plainly: short sentences, no jargon. Erkan should be able to read every line you wrote.
