# Playmat redesign: iPad, iPhone and desktop

Owner's design round, 2026-12-22 to 2026-12-26 (Figma file "playmat design round"). The owner asked on
2026-12-26 for it to be built and shipped overnight without waiting for approvals; the calls marked
**(my call)** are for their review.

## Why

The mat of 2026-12-22 moved the side panel's jobs into floating boxes that covered cards. This one has a
table, one bar in the middle that asks and answers, and nothing else. It must be easy with a thumb,
feel like cards on a table, and fit a phone.

## Goals

- One arrangement for iPad and iPhone upright; one for iPad sideways and desktop.
- The bar is the only place that asks. Nothing floats over the board except a card being read.
- Tapping and dragging both do everything a card can do.
- Motion with weight: lift, tilt, springs, an arrow that locks on, hits you feel. Still with Calm, and
  with reduced motion.

Not in it: the coach on the mat; the tutorial, study and drills (they keep the side panel); new rules.

## Approaches

1. **Restyle the old mat.** Cheapest, but its prompts float by design.
2. **A new board and bar for the mat, over the same game shell (chosen).** The shell keeps the rules
   calls, keyboard, dialogs and drag; the old layout is untouched.
3. **A canvas or WebGL board.** Smoothest in theory; loses the accessibility, text and tests, and the
   compositor already runs these transforms at full rate.

## Layout

Sizes scale from the card height `h` (width `h × 63/88`).

**Upright.** From the top: the opponent's hand, DON!! and trash run off the top edge (0.35 h shows);
their Leader row; their Characters; the bar; your Characters; your Leader row; your DON!! row with the
hand fanned over it. Five columns: Life and DON!! at the left edge, Leader on the axis, Stage beside
it, deck and trash at the right edge. The opponent's side is yours turned round.
iPad bar: 52 px, one row. Phone bar: buttons in the first row, the question under it.

**Sideways and desktop.** The hand peeks at the bottom. Leader row: DON!! deck, active DON!!, rested
DON!!, Leader on the axis, Stage, deck, trash. Life stands beside the Characters it protects. No wider
than 9.6 h, centered.

**Phone sideways.** Cards would be 40 px wide: it asks for the phone to be turned, and keeps the game.

Characters stand in the middle and make room for each other; there are no five boxes. A rested card is
drawn smaller only when a row would not fit.

**Counts** sit flush with the outer edge of their pile, 13.7% of the card's height from its top (from
the bottom for the opponent). Never smaller than 13 px. Hands have none. An empty pile shows none,
except a red 0 for Life. Trash: an eye on the inner side of the number, behind a gray line.

## The bar

`{label, turn and phase, message, buttons, menu}`. No fill, no box.

- Label: whose turn, only. "Your turn" blue, "Opp turn" orange, "Setup" white. Under it "Turn 7 · Main".
- Message: the last move when nothing is asked; the card's own words when something is, with its
  keywords in the colors they are printed in; a number in a battle (red −3000, green +0 or more).
- Outline: deciding or backing out. Solid gold: confirms or moves on. "You may" has two equal outlines.
  Red only when that tap loses the game.
- A question comes first and its buttons half a second later. End turn ignores taps for a moment after
  it appears.
- Long text: smaller at three lines, then cut; a tap on it opens the card.
- "You" or "Opponent" is named only when their card makes you choose.

Cards to choose from (a search, a trash, the opening hand, an order) lie in a tray over the opponent's
Characters: one row, or two with pages.

## Dragging

- Play: the card grows, tilts back and rides above the finger; your area lights; the others make room;
  over the area it lies flat in the place it will take.
- Attack: pull from the card; the arrow follows and locks on to a card it can hit; the bar shows the
  number. Letting go on a target asks for Attack once. **(my call: a slip of the finger must not attack)**
- DON!!: pull from the pile; further left takes more.
- Counter: onto the card that defends. A Blocker: tap it.
- Anywhere else the card springs home. Nothing is said.

## Marks

Playable: 1.5 px white. Selected: 2.5 px gold. Attack arrow: red, widening, a solid point, dark edge,
behind cards that lie between. Changed power: a tag beside the print, green up, red down. Changed cost: a
numbered die on the cost. Frozen: icy tint and a snowflake. Hits: half a second each; Calm has none of
the movement.

## Opening and ending

Upright: your Leader top left, theirs bottom right. The ending is the same picture: the result across
the Leader, "Return to board", then the board with Review, New game and Rematch in the bar.

## Everywhere, not only the mat

Black instead of navy; three dots for the menu; the thinner outlines; the arrow; the die; frozen cards;
the button rule in new places. The side-panel layout keeps its shape.

## Defaults (my call)

Phones: always the mat. Touch tablets: on. A computer with a mouse: the side panel, with the mat in the
menu.

## Accessibility

Same names, roles, zones and keys as today: `#decision` is the bar, one Tab stop per zone, the log and
the questions' words stay readable by a screen reader. Tap targets 44 px (36 px high buttons with a 44 px
reach on phones).
