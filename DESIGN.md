---
name: OPTCG Sim (working name)
description: A table you sit down at. Black ground, big cards, few words, one gold thing to do next.
colors:
  bg: "#0b0e12"
  mat: "#11161d"
  mat-zone: "#18202a"
  mat-line: "#2a3441"
  mat-rule: "#7d899a"
  surface-1: "#141920"
  surface-2: "#1b212a"
  surface-3: "#242b36"
  line: "#2a323d"
  line-strong: "#7d899a"
  text: "#e8ecf1"
  text-muted: "#aeb7c3"
  text-subtle: "#96a0ad"
  primary: "#ffd84a"
  primary-hover: "#ffe58a"
  on-primary: "#1a1300"
  accent: "#8fe3ff"
  accent-hover: "#b6edff"
  on-accent: "#021a26"
  accent-text: "#9ee7ff"
  opponent: "#f5a35c"
  on-opponent: "#1f1000"
  opponent-text: "#f7b277"
  warning: "#f2c94c"
  on-warning: "#1c1300"
  attack: "#ff6b7a"
  hit: "#ff3b4e"
  lose: "#c8283e"
  on-lose: "#ffffff"
  success: "#5fd49a"
  success-text: "#6edca6"
  danger-text: "#ff8f9a"
  don: "#b7a3ff"
  plate: "#06080b"
  plate-text: "#ffffff"
  focus: "#f4f7fb"
  focus-gap: "#06080b"
typography:
  hero:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "76px"
    fontWeight: 800
    lineHeight: "72px"
  display:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: "40px"
    letterSpacing: "0.005em"
  headline:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: "28px"
    letterSpacing: "0.005em"
  body-lg:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  body:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  body-sm:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  button:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "16px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
  numeric:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "32px"
    fontFeature: "'tnum' 1, 'ss01' 1"
rounded:
  "1": "4px"
  "2": "6px"
  "3": "8px"
  "4": "12px"
  around-cards: "14px"
  pill: "999px"
spacing:
  "0-5": "2px"
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.3}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.3}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-danger:
    backgroundColor: "{colors.lose}"
    textColor: "{colors.on-lose}"
    rounded: "{rounded.3}"
  segmented-on:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
  chip-on:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
---

# Design system: OPTCG Sim (working name)

Two sources, one job each:

- **Values:** `app/src/styles/tokens.css`. The list above copies its dark `:root`.
- **Pictures:** the [Figma kit](https://www.figma.com/design/rzQazGYVgalj7XLAbEOJjo), which is private. Its first page says which pattern to use, and "Routes and states" links every address in the app to its drawings. Look there before drawing or building a screen.

What the code does not do yet is listed at the end. Where this file and the code differ on a value, the code is right.

## Overview

**The app is a table you sit down at, not a dashboard.** The cards are the picture. Words name things and then stop. One gold button says what to do next.

- Black and gray ground. Blue is you, orange is the other player.
- Heavy italic capitals name a thing or a move. Plain Inter says a sentence.
- Spacing and size show what belongs together. Lines and boxes are the last resort.
- Nothing on a screen repeats what a card or a button already shows.
- Desktop, iPad both ways up, and phone. WCAG 2.2 AA. American English.

## Colors

- **Gold** (`primary`): the one button that confirms or moves things on. One on a screen. Also the wordmark's ring.
- **Blue** (`accent`, `accent-text`): you, your side, and what you can do. Never links, chips or decoration.
- **Orange** (`opponent`, `opponent-text`): the other player.
- **White** (`text`): links, the chosen part of a segmented choice, a chip that is on.
- **Red** (`lose`): a button that deletes something or loses the game. `attack` and `hit` are for the attack line and a hit; `danger-text` is for words.
- **Green** (`success`): done, won, saved.
- **Ground:** `bg` for pages and the menu, `mat` for the board, `surface-1` to `surface-3` for panels, raised things and what is under the pointer.
- **Card colors** (`--c-*`, `keyword/*`): keyword boxes in the game use the colors printed on the cards.

**One gold.** Two gold buttons on a screen means the screen has not decided.

**The coach's pick** is a yellow ring with a glow (`warning`), and only after the player asks for a hint. What is merely legal keeps a still blue ring.

**Numbers on card art** sit on opaque dark plates (`plate`).

**Color is never alone.** A word, number, icon or shape says the same thing.

**Checked pairs.** Every text and control pair is in `scripts/contrast.ts`, which runs in the build. Add a new pair there first.

## Type

Barlow Condensed 800 italic, in capitals, for names, titles and buttons. Inter for everything else, with tabular numerals.

| Use | Size |
| --- | --- |
| A Leader's name on a stage | 76/72 |
| Page title | 40/48, or 32/40 on a phone and in panels |
| Section title | 24/32, 20/28 |
| Button | 18 in the game, 16 on pages, 24 large |
| Sentence | 16/24, 14/20 |
| Small | 13/18, 12/16 at the least |
| Battle power | 28/32, 44/48 on a stage |

A full sentence is never in the display font.

## Words

- A short title and about five words. Then cut again.
- No text that explains a screen on the screen. Explaining is Training's job.
- A card that asks for something uses its own keyword and exact words, for that step only. No card names on buttons.
- Whose turn: "Your turn" or "Opp turn", with "Turn 7 · Main" small beneath.
- An error says what happened, what is safe, and the way out.

## Kinds of screen

Pick one of these before anything else.

| Kind | For | Drawn on |
| --- | --- | --- |
| Two sides | Choosing or showing a game between two players: home, who plays, Watch, the ending | Menu and home |
| One side and a panel | One card is the subject, with something to read or pick: a deck, a guide, a review, the pickers | Decks, cards and meta |
| One floor | One question that is nobody's side: first visit, joining a group, sealed, not found | Sealed, friends and watch |
| Grid | Decks or cards to look through | Decks, cards and meta |
| List or table | Things compared by words or numbers. On a phone a table becomes two-line rows | Games and progress |
| The mat | A game | The board |
| Guide and mat | A lesson, a drill, a rule. Beside the mat, or above it on a tall screen | Training |
| Message | Nothing to show: empty, loading, offline, broken | Settings and messages |

## Layout

- 4 px grid. Steps: 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Page margins: 72 on desktop, 32 on iPad, 16 on a phone.
- The board and the two-sided screens look at shape before width: taller than wide is upright.
- Two sides stack on a tall screen, yours on top. A panel goes under its card.
- Touch targets are 44 px. The smallest target anywhere is 24.
- The mat's layout moves for one thing only: the side panel, 336 wide on desktop and 264 on a sideways iPad. On a tall screen or a phone it is a sheet from the bottom.

## Corners, lines, depth

- 8 px: buttons, tags, empty places. 12: the bar, rows. 14: areas that hold cards. Round: chips and switches only.
- On the mat: 2.5 px for a selected card, 1.5 for one you can play, 1 for a button.
- Focus is a two-tone ring, 2 px light with a dark gap, so it reads on any art.
- Shadows are for what a hand could pick up: cards, the hand, and what floats to ask a question. The hand's shadow is big and soft.
- Order, bottom to top: board, raised card, attack line, bar, popover, dock, dragged card, dialog, message. Use the `--z-*` names.

## Motion

- 120 ms feedback, 200 panels, 240 a card moving, 320 large panels, 420 the VS slam.
- Motion shows where a thing went, or that a press landed.
- A carried card tips back and leans into its movement, over a long shadow, and lies flat where it will land.
- Things arrive on an ease-out and leave on an ease-in. Landing may overshoot a little. Use the `--ease-*` names.
- The home's rays start at the middle of each card and travel with it, turning 18° in 30 seconds. Going to a list and back takes 520 ms: the seam sweeps, the card glides, the list slides in. A picked deck is dealt over the last one.
- A loop may glow. It never moves a control.
- Only transform, opacity and shadow move. CSS and the browser's animation API; no library.
- With Effects on Calm or reduced motion, all of it is still, and the pauses on the opponent's moves get longer: 800 ms, 1200 after an attack.

## Parts

**Only controls look pressable.** Who did it, a zone's name or a phase is a word, never a filled tag.

**Buttons.** Gold confirms or moves on. Outline is for still deciding, backing out, or equal choices. Red deletes or loses. 8 px corners, display font.

**Play plate.** The gold plate tilted 6° across the seam. One word: Play, Go, Read, Next, Again. "VS" is the same plate after the press.

**Versions.** While a side of the home is being changed, the Leader's printings are a row of small cards under the large one: a bar in the side's color under the one it wears. One press deals it in. The row's place is held when there is only one. Each side keeps its own, also in the game.

**Corner tabs.** The two bottom corners of the home and Watch, cut on the seam's slant. The whole tab is the target. White under the pointer or while its list is open.

**Deck row.** The Leader's card, name, build and record. Hover lights the row, grows a bar in the side's color and lifts the card. Chosen keeps the bar and a tint of that color.

**Deck tile and card tile.** The card is the tile. A deck has Play and Edit under it, and your own has a pencil by its name. In the builder a card shows how many are in your deck.

**A name that can be changed.** The name with a pencil after it; a press on either opens a field in its place. Enter or leaving keeps it, Escape or an empty field does not.

**Segmented choice.** Two to four options that are all worth seeing. More than that is a drop-down.

**Long lists.** A list that can pass a dozen entries has a "Find" box that filters as you type.

**Tabs.** Decks, Meta and Cards are three tabs of one place. The menu itself is Play, Decks and Learn, with My games and the gear at the right. Nothing else goes in it.

**Chips.** They narrow a list. White when on.

**The bar.** Everything the game asks, one ask at a time, between the two sides. No fill at rest; a raised, see-through sheet while the attack line crosses it. Whose turn on the left, the ask or the last move in the middle, buttons and three upright dots on the right. Two effects waiting are pages in the bar.

**Defending.** Just the number: red with a minus, green with a plus or +0. Buttons: Take the hit, Block, Counter, Block + Counter. "Take the hit" is red when it loses the game.

**Counts.** On the outer edge of a pile, 13.7% of the card's height in from its end. 32 px high with a 20 px number. The trash has an eye beside the number. No count on hands, and none on an empty pile, except a red 0 for Life.

**Changed cards.** The printed cost or power stays, with the new number beside it: a numbered die for cost. Frozen is a tint and a snowflake.

**Card detail.** One order everywhere: name, what the card is here (copies in a deck, or "Their Character · Rested"), numbers, words. On the site the versions are under the picture, and one press uses one. One window, one scroller: the page behind is still, and the name and ✕ stay in view. Say what is wrong with a card, never that it is fine.

**Opening a card.** On the site, a press on any card. In a game, hold any card: the details open and stay after the lift. A card with nothing to do opens at a tap; a card with a move is selected, and its name in the bar opens it. A tap that selects a card never opens a detail over the board. In a game the details lie over the opponent's side, off the cards in play; corners resize them with a mouse. On a phone they are a sheet, which leaves when the game asks something.

**Copies.** Minus, number, plus, 44 px each, the number always between the two. In the details and in the deck's rows, never on the grid, which shows the count as a tag with a flat right edge.

**Side panel.** Reading while you play: coach, event log, a card, a review.

**Dialogs.** Only to stop a loss: giving up, leaving, deleting. A choice in the game goes in the bar.

**The ending.** The words run across the middle of the card. "Return to board" is there. When you lose, your own Leader is large and faded.

**Pack.** The sealed pack is torn open, then the cards come one at a time. The pack in the Figma kit is a gray stand-in; the app's own pack is the design.

**Loading.** Shapes of what is coming when the layout is known; a spinner only when it is not.

**Icons.** Phosphor, across the whole app.

**Wordmark.** "OPTCG SIM" in the display font after an 18 px gold ring. It is a working name, not a logo.

**Card art** loads at runtime. The repo ships three official images (the deck back, the DON!! back and the DON!! front) and the OP-18 pack art. No other Bandai art, and no logos.

## Training

**The stage** (`Stage`, `Side`, `Spot` and `Plate` in `app/src/stage/`). Learn, drills and every ending use the home's face-off: two halves, the slanted seam, one gold plate. The left half is yours, in blue. The right half is a question or what comes next: neutral black, never the opponent's orange. A question is set in Inter, a name in the display font (`Name`, with `ask` for a question).

**A list on the stage.** The chosen card grows on the left with the list beside it, or under it when upright. Picking changes the card at once. The gold button moves beside the card, so there is still one. Back, Escape and "Learn" close the list.

**Marks.** A lesson's scenes are short bars (`Pips`): gray to do, white the next one, green done, always with words for a screen reader. "Done", "Read" and "Passed" have a check (`Mark`). "Not passed yet" has none.

**The ending** (`Finish`). What you finished is on the left: a card stamped "Done" in a white outline (`Stamp`), a fan of cards for a stage of the course (`Fan`), or a drill's score (`Score`). What comes next is on the right. The plate between says "Next", "Play" or "Again", and has the focus, so Enter goes on.

**The guide** (`Step` in `app/src/guide/`). Beside the mat, or above it when upright; never on it. In order: what to do, one hint, "Look closer", then "Start over" and "Leave" as plain links. The explanation shows only when the guide is beside the mat. Above the mat it is behind "Look closer".

**The verdict.** "Nice!" in green with a check, or "Not yet" in yellow with a circled cross. Then the two powers, yours blue and theirs orange, with <, = or > between, and one line of ten words at most. The powers show only when that battle explains the result.

**The course, on Progress.** Four strips of small cards: full color with a check when done, ringed when next, dimmed otherwise. A card without its picture is not dimmed. The heading counts lessons and scenes.

**Motion.** The plate slams and says "Go", the stamp and the verdict slam once, and the count goes up by one. With Effects on Calm or reduced motion, nothing moves.

## Do and don't

| Do | Don't |
| --- | --- |
| Let the cards be the picture | Build a dashboard of gray panels |
| Group with spacing and size | Put a line around everything |
| One gold button | Gold for decoration, or for something finished |
| Blue for you, orange for them | Blue links, chips or tabs |
| Put a new color pair in `contrast.ts` | Write a color, layer or timing by hand |
| Draw empty, loading, error, the longest name and a phone | Call a screen done from its happy path |

## To add a screen

1. Find its kind above.
2. Copy the nearest set of drawings in Figma: desktop, iPad, phone.
3. Use the parts. If one is missing, make it with all its states first.
4. Cut the words.
5. Draw the hard cases.
6. Add it to "Routes and states".

## Where the code is behind

These are proposals from the Figma round of 2026-12-28, not shipped, ranked by how much a player would notice. The full list is on the kit's "Foundations" page.

Noticed right away:

1. The coach cannot be opened from the playmat. Proposed: a side panel, opened from the game menu.
2. Buttons have two shapes: older pages (Learn, Settings, Rules, Drills, About, sealed) still draw pills. Proposed: 8 px corners everywhere.
3. Links have two looks: blue on those pages, white and underlined on the new ones. Proposed: white and underlined everywhere.
4. 26 system drop-downs in 11 files. Proposed: a segmented choice for two to four options, one drop-down part for the rest.
5. The game menu has 13 lines. Proposed: four groups.
6. Watch setup is a form in a box. Proposed: the home, with two AIs.
7. The mat's Rewind, End turn, Roll, Stage and Trash words are in Inter. The approved design has the display font.

Noticed on some pages or screens: 16 breakpoint widths (proposed: 560, 860, 1100 and 1600), a paragraph under most settings, a box around the page title, blue filter chips, the speed choices, row and button hover, the phone's corner tabs, and 11 px text.

Only in the code: fixed `--c-*` colors, no name for the 14 px corner or the 420 ms slam, `--z-modal` used in two rules but never defined, and layers written by hand.

## Deferred by the owner

**The light theme** is hidden and unused. Do not design for it, and do not remove its code for now.
