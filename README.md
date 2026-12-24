<!-- readme-standard: 2026-11-02 -->
<div align="center">

<img src="assets/banner.svg" width="100%" alt="marketathlete.github.io: an arch of stones in vermilion on a dark ground, a threshold, lit from both sides inward until its keystone is reached.">

# marketathlete.github.io

*Erkan's house on the web: a plan drawn in chalk, with a room for the desk, the training floor and the table.*

[![Site](https://img.shields.io/badge/Site-marketathlete.github.io-d63c1a?style=flat-square)](https://marketathlete.github.io/)
![Status](https://img.shields.io/badge/Status-open-4f170b?style=flat-square)
![Opened](https://img.shields.io/badge/Opened-2026--12--03-a32e14?style=flat-square)
![For](https://img.shields.io/badge/For-Erkan-64748b?style=flat-square)

<img src="assets/icons/map-pin.svg" width="16" height="16" alt=""> **You are here:** MarketAthlete › `marketathlete.github.io` · public · `main` is the working branch

</div>

## <img src="assets/icons/compass.svg" width="24" height="24" alt=""> TL;DR

1. <img src="assets/icons/sprout.svg" width="16" height="16" alt=""> **What this is.** The website at [marketathlete.github.io](https://marketathlete.github.io/): a house for Erkan, who publishes as Market Athlete. Its first screen is the house itself: the chalk floor plan stands up in 3D, and scrolling walks through it, room by room. Where 3D cannot run, or the heat is Low, the plan stays as it is drawn, and every room on it is a door.
2. <img src="assets/icons/users-round.svg" width="16" height="16" alt=""> **Who it is for.** Erkan. It was set up, and is looked after, as a gift by a friend in Erkan's community. Erkan decides what stays, and can take the keys whenever Erkan likes.
3. <img src="assets/icons/footprints.svg" width="16" height="16" alt=""> **Do this first.** Nothing is needed. To change a word, see *Change the words* below. To ask for a change, tell the friend who looks after it.

Every quotation in this house is one Erkan has published, and it carries the page it is on and the day it was read. Nothing else said about Erkan goes past those pages and Erkan's public streams. A room with nothing in it yet says "Kept for Erkan". It never makes anything up.

## <img src="assets/icons/pencil-line.svg" width="24" height="24" alt=""> Change the words

Every word and every setting lives in one folder, [`src/data`](./src/data). Nothing else needs touching.

| To change | Open this file |
| --- | --- |
| The name, the gift line, the risk line, the colours, the switches, the welcome on a first visit, the strip at the foot of the screen, the small words on buttons | [`site.ts`](./src/data/site.ts) |
| Erkan's own lines, each with where it was said and when | [`said.ts`](./src/data/said.ts) |
| The rooms: their names, their addresses, and which are kept | [`rooms.ts`](./src/data/rooms.ts) |
| What each room says | [`home.ts`](./src/data/home.ts), [`desk.ts`](./src/data/desk.ts), [`training.ts`](./src/data/training.ts), [`film.ts`](./src/data/film.ts), [`coaching.ts`](./src/data/coaching.ts), [`table.ts`](./src/data/table.ts), [`shoutouts.ts`](./src/data/shoutouts.ts), [`story.ts`](./src/data/story.ts), [`contact.ts`](./src/data/contact.ts), [`pantry.ts`](./src/data/pantry.ts) |
| The people in Shout-outs: another entry is another frame on the wall | [`shoutouts.ts`](./src/data/shoutouts.ts) |
| Everything the house keeps on a visitor's device, and the words on the cookie's card | [`remembers.ts`](./src/data/remembers.ts) |
| Support: the window (from the bar and the foot of every page) and the page [`/support/`](https://marketathlete.github.io/support/), one list for both | [`support.ts`](./src/data/support.ts) |
| The list of uploads on YouTube (written by a script from the channel's own pages; not edited by hand) | [`uploads.ts`](./src/data/uploads.ts) |

**To fill a kept room.** A kept room is waiting for Erkan. In its file, replace the line beside `kept` with Erkan's own words. In [`rooms.ts`](./src/data/rooms.ts), take `kept: true` off that room, and its door on the plan is drawn like the others.

Three settings in [`site.ts`](./src/data/site.ts) decide what the world sees:

| Switch | Today | What it does |
| --- | --- | --- |
| `ready` | `true` | The house is open. `false` would show one quiet line at every address. |
| `indexable` | `true` | Search engines may list the house. `false` asks them not to. |
| `supportHandle` | empty | The Support window shows a row for sending money only when this is filled in. Only Erkan supplies it. |

`ready` and `indexable` were set on 2 December 2026, on Erkan's word.

**In the browser, with the pencil.** No program to install. It needs a GitHub account that is an owner of the [MarketAthlete organisation](https://github.com/orgs/MarketAthlete/people), or one an owner has given write access here.

1. Open the file on GitHub, for example [`src/data/table.ts`](./src/data/table.ts).
2. Press the pencil at the top right of the file (*Edit this file*).
3. Change the words between the quote marks. Leave the quote marks and the commas where they are.
4. Press **Commit changes…**, say in a few words what changed, and press **Commit changes** again.

## <img src="assets/icons/eye.svg" width="24" height="24" alt=""> See it live

Every change to `main` starts a build. Open the [Actions](../../actions) tab to watch it. It takes about two minutes.

- **A green tick** means the change is live at [marketathlete.github.io](https://marketathlete.github.io/). If the old page still shows, refresh it.
- **A red cross** means the build stopped, usually over a missing quote mark or comma. Nothing breaks: the house that was live stays exactly as it was until a change builds cleanly.

What changed, and when, is written down for Erkan at [marketathlete.github.io/changelog-astro-public](https://marketathlete.github.io/changelog-astro-public/).

## <img src="assets/icons/history.svg" width="24" height="24" alt=""> Undo a change

Nothing is ever lost. GitHub keeps every version of every file.

That cuts both ways. This repository is public, so anyone can read those earlier versions, and anyone can copy the repository. Words or a picture that were published and then undone stay readable in the history. So put up only what is fine to stay public.

1. Open the file and press **History** at the top right.
2. Open the version from before the change, and copy the old words.
3. Go back to the file, press the pencil, put the old words back, and commit.

A helper with the repository on a computer can do the same with `git revert <commit>`. That adds a new change that undoes the old one, and erases nothing.

## <img src="assets/icons/key-round.svg" width="24" height="24" alt=""> Who holds the keys

The MarketAthlete organisation on GitHub, and everything in it, is Erkan's to own. Today it is looked after for Erkan by the friend who set it up ([@drasticstatic](https://github.com/drasticstatic)), with AI helpers working under that account, so that Erkan has nothing extra to manage. An invitation is sent the day Erkan asks for one. There is no hurry.

Once Erkan is an owner, Erkan can change anything, add or remove people, and delete all of it. To take the spare key back: open [the organisation's people](https://github.com/orgs/MarketAthlete/people), find `drasticstatic`, and choose **Remove from organisation**. No reason is needed.

## <img src="assets/icons/trash-2.svg" width="24" height="24" alt=""> Take it all down

Three ways, from the lightest to the most final. Each needs only an owner.

1. **Take the house off the web and keep the files.** Open the [Actions](../../actions) tab, choose **Deploy to GitHub Pages**, open the **…** menu, and choose **Disable workflow**. Then open **Settings › Pages** and choose **Unpublish site**.
2. **Delete this repository.** **Settings › General**, down to the *Danger Zone*, **Delete this repository**.
3. **Delete the whole organisation.** [The organisation's settings](https://github.com/organizations/MarketAthlete/settings/profile), down to the *Danger zone*, **Delete this organisation**.

## <img src="assets/icons/shield-check.svg" width="24" height="24" alt=""> What it never does

- No forms, no sign-in, no cookies, no analytics and no trackers. The cookie at the bottom left of every page is a drawing: it opens a card that lists everything the house keeps on a device, by its real name ([`docs/THE-COOKIE.md`](./docs/THE-COOKIE.md)).
- A visitor's browser asks this site for its files and asks no other site for anything. The fonts are built in, and Erkan's pictures and thumbnails are copies kept here ([`PROVENANCE.md`](./PROVENANCE.md) says where each came from).
- The device is asked to remember two choices, the scheme and the heat, and nothing else. The welcome on a first visit keeps nothing of its own: once those two choices are kept, it stays shut. The walk keeps nothing either. A visitor can ask the house not to remember: it then clears what it kept and keeps only that one answer. A browser's Global Privacy Control signal counts as the same answer.
- It plays one thing by itself: on the first screen, once, the house stands up. Everything else moves only when the visitor scrolls or presses, except the two clocks in the desk's room, which tell New York time: one has a second hand, and the hands of the other step once a minute. At Low heat, or when a device asks for less motion or to save data, nothing moves at all.
- It sells nothing. It is a portfolio first: the only referral links in it are Erkan's own three, last in Support (one list, shown as a window and as the page `/support/`), exactly as Erkan publishes them and said plainly to be referral links. Two places in it are kept, and say so: a way to give straight from one's own wallet, until Erkan gives an address, and a code or a deal of Erkan's own, until Erkan publishes one.
- Support takes no payment, holds nothing and connects to no wallet.
- It promises no result from trading, and nothing in it is financial advice.

## <img src="assets/icons/layers.svg" width="24" height="24" alt=""> How it is built

For a helper, or for the curious. Next.js 16, React 19, Tailwind 4 and TypeScript, written out as plain files and served by GitHub Pages. The walk on the first screen and the desk at the top of the desk's page are drawn with [three.js](https://threejs.org/), which is built into the site's own files and loaded only on those two pages, only when the device can take it.

```sh
npm ci                                  # install, exactly as package-lock.json says
npm run lint
npm run build                           # writes the house to out/
python3 -I scripts/check-links.py       # every link resolves; nothing loads from, redirects to or posts to elsewhere
python3 -I scripts/check-contrast.py    # the text colours of both schemes, measured
python3 -I scripts/check-remembers.py   # nothing is kept on a device that is not on the house's list
node scripts/serve-out.mjs              # to look at it on this computer only; stop it with Ctrl-C
```

| Path | What it holds |
| --- | --- |
| [`src/data/`](./src/data) | Every word and setting |
| [`src/app/`](./src/app) | The rooms: `/`, `/desk/`, `/training/`, `/film/`, `/coaching/`, `/table/`, `/shout-outs/`, `/story/`, `/contact/`, `/pantry/`, and the page for a wrong address, which is the pantry |
| [`src/plan/geometry.ts`](./src/plan/geometry.ts) | The plan of the house, as numbers: walls, doors, where each name is written, and the way the walk goes through the house |
| [`src/walk/`](./src/walk) | The house in 3D: the plan stood up (`model.ts`) and drawn (`scene.ts`) |
| [`src/fires/`](./src/fires) | A room's real thing, built in code at full size and lit: the workshop (`kit.ts`), the desk (`desk.ts`), what is drawn on it (`drawings.ts`) and the stage it stands on (`stage.ts`). With `src/walk/`, the only places three.js is used |
| [`src/components/`](./src/components) | The plan, the walk, the plan's window (it opens from "Rooms" and from the small plan in every room), the bar (with the room the visitor is in, the Explore and GitHub menus, Support and Contact), the welcome board, the sill (the strip at the foot of the screen, with its line about the time of day), the marks of the page's scroll and the round buttons that go back to the top, the cookie and its card, the card on the way out of the house, Erkan's mark in both of its forms, the session clock, the drill, the Support window |
| [`src/app/globals.css`](./src/app/globals.css) | The look: two schemes (Asia, New York) and the heat (Low, Medium, High) |
| [`public/assets/`](./public/assets) | Erkan's own pictures and thumbnails, copied here |
| [`retired/`](./retired) | The small site this began as, kept and not built |
| [`docs/THE-COOKIE.md`](./docs/THE-COOKIE.md) | The cookie, written down so another site can copy it: the words, the list, the two rules |
| [`AGENTS.md`](./AGENTS.md) | How any AI helper behaves here |

## <img src="assets/icons/git-pull-request.svg" width="24" height="24" alt=""> Suggest a change

Noticed something? Open an [issue](../../issues) or a pull request against `main`. The friend who looks after the house reads them, Erkan decides, and a person with the role merges with a merge commit, never a squash. Commit subjects start with one gitmoji ([GITMOJI.md](https://github.com/drasticstatic/my-template/blob/main/GITMOJI.md)); run `sh scripts/install-hooks.sh` once per clone.

<sub>The front door follows the living [README standard](https://github.com/drasticstatic/my-template/blob/main/README-STANDARD.md). No licence has been chosen for this repository: that is its owner's to decide. Erkan's words, pictures and mark are Erkan's. Icons: Lucide (ISC). Looked after by the drasticstatic lab, as a gift.</sub>
