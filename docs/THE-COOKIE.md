# The cookie: what a site remembers, and how to ask it not to

A pilot, first built for this house on 11 December 2026. It is written down here so another site can copy it.

**What a visitor meets.** At the bottom left of every page there is a small chocolate-chip cookie with a bite
missing. It is a drawing: this site sets no cookies. Pressing it opens one card, "What this house remembers". The
card lists every item the site keeps on the visitor's device, each by its real name in the browser's storage, with
what it is for and what is there at that moment. It says what is fetched from elsewhere (nothing) and that nothing
is sent anywhere. It has one button, and a second, Welcome, that opens the board by the door again.

## The two rules

1. **The list is the truth.** Anything the site keeps on a device is on the list, under its real name. Before the
   site keeps anything new, the new item goes on the list first. Every name starts with one prefix, so a name that
   somebody forgot to list is still cleared.
2. **"No" means nothing.** When a visitor asks the site not to remember, everything on the list is cleared and
   nothing is kept again. The only thing kept is the answer itself. A browser's Global Privacy Control signal
   (`navigator.globalPrivacyControl`) counts as the same answer, and then not even the answer is kept.

`python3 -I scripts/check-remembers.py` checks rule 1 against the source: it fails if the code keeps something
under a name that is not on the list, or keeps anything outside the three files named below.

## The list file

[`src/data/remembers.ts`](../src/data/remembers.ts) holds the list and every word on the card. For this house:

| Name in the browser's storage | What it is for |
| --- | --- |
| `marketathlete-scheme` | the light the visitor chose, Asia or New York |
| `marketathlete-heat` | the heat the visitor chose, Low, Medium or High |
| `marketathlete-welcome` | that the board by the door has been shown, as its round ("2" since 14 December 2026, when everyone was shown it once more) |
| `marketathlete-remember` | the answer, kept only after the visitor asks: the one word "no" |
| `marketathlete-astrolog` | kept by the record of changes, which is served at the same address: how those pages look |
| `marketathlete-astrolog:visits` | kept by the record of changes: when those pages were last opened |

The last two are not the house's own. They are listed because pages at the same address share one storage, and a
list that left them out would not be whole.

## The words

These are the card's words in this house. Another site changes the name and the items, and keeps the shape.

- The cookie's name, for a screen reader and under the pointer: **What this house remembers**
- The title: **What this house remembers**
- Under it: "Everything the house keeps is kept on this device, in this browser's own storage, under the names
  below. There is nothing else."
- Each item: its name in storage, what it is for, and "On this device now:" with the word that is kept, or
  "nothing".
- The line that nothing leaves: "Nothing is sent anywhere. The house makes no outside request: every file a page
  needs comes from this address. There are no trackers and no forms, and no cookies are set. The cookie in the
  corner is a drawing."
- A row on every card (13 December 2026, the pattern's 1.1): **What is fetched from elsewhere**, and under it
  **Nothing.** Where a site does load something from another address, the row names each address and what comes
  from it.
- At the end of the card's words, the way back to the board by the door: "The board by the door, where you chose the light and
  the heat, opens again from here, and from Welcome on the sill at the foot of every page." and a button,
  **Welcome**. It closes the card and opens the board, by keyboard too; nobody needs a private window to see it
  again.
- The one button: **Ask this house not to remember**
- After it is pressed: "Done. The house has cleared everything above, and from now on it keeps only your answer.
  Every visit starts in the house's own light and heat." The same button then reads **Let this house remember
  again**, which is the way back.
- With the browser's signal, in place of the button: "This browser sends the Global Privacy Control signal. The
  house takes that as the same answer: it has cleared everything above and keeps nothing, not even the answer.
  Every visit starts in the house's own light and heat."

The site's footer must stay true as well. Here it reads: "The house asks this device to remember two choices, the
scheme and the heat, and nothing else. Ask it not to, and it keeps only that answer. No cookies are set, and there
are no trackers and no forms: the cookie in the corner is a drawing, and it shows everything that is kept."

## How it is wired

Only three files touch the browser's storage:

| File | What it does |
| --- | --- |
| `src/app/layout.tsx` | a small script that runs before the first paint. If the answer "no" is kept, or the browser sends the signal, it clears everything under the prefix except the answer, marks the page `data-remember="no"`, and reads nothing. Otherwise it reads the two choices, so the page arrives as it was left, with no flash |
| `src/components/Controls.tsx` | `setChoice`, the one place a choice is kept. It keeps nothing while the page is marked `data-remember="no"`: the choice then shows for this visit only |
| `src/components/Cookie.tsx` | the cookie and its card: reads what is kept to show it, clears it, and keeps or removes the answer |

## What it must do for everyone

- The cookie is a real button with a name, and the card is the browser's own dialog. Escape closes the card, and
  the keyboard goes back to the cookie.
- Nothing moves, so a visitor who asked for less motion sees the same thing.
- With JavaScript off the cookie does nothing, and the site keeps nothing either: keeping needs JavaScript.
- The drawing is made of the site's own materials. Here it is chalk: an outline and five chips, in the colour of
  the words beside it. A site that copies the pattern draws its own.

## A welcome, when nothing may be kept

A site that greets a first visit needs to know a visit that is already under way, or it greets every page. This
house keeps nothing to know it. The small script that runs before the first paint asks the browser two things: was
this page reloaded or come back to, and was an earlier page in this tab a page of the house. If either is so, the
visit is under way and the welcome stays shut. Otherwise it opens, once. Where a browser cannot say, the welcome
opens again, which is the gentler mistake.

## What is not solved yet

The record of changes at this address is built from a kit that other homes share, and the kit does not read the
answer or the browser's signal: it keeps its two items while a visit is under way. Its own settings (`org.js`) clear
them at the start of each new visit once the visitor has asked not to be remembered, and so does the house, so they
do not outlast the next visit. The card says so in plain words. The lasting fix is in the kit: read
`<prefix>remember` and the signal before keeping anything.
