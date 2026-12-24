# Playmat mode: the whole game on the mat

Owner's request, 2026-12-21: "Playing with just the iPad. Tapping cards. Ending turns. Not using the
side panel at all. Just the playmat all game. Every interaction and card detail has to be on the
playmat." The owner chose approach A (below) and approved the mockups on 2026-12-22.

## Why

On an iPad the side column takes about a quarter of a sideways screen and about 40% of an upright
one. The owner wants to play a whole game by touch with the screen given to the playmat: bigger
cards, nothing to look at off to the side, and nothing that only the side column can do.

## Goals

- A **playmat mode** in which the game screen has no rail (no side column sideways, no stacked
  panel upright). The board takes the whole screen.
- A whole game is playable by touch in this mode: every decision, card detail, End turn, Rewind,
  the log, concede, settings and home are reachable on the mat.
- Bigger cards: about 20% bigger sideways at 1180 × 820, and nearly twice today's size upright at
  1024 × 1473 (how an iPad Air held upright lays out, `useTabletPortraitFit`).
- On by default on touch iPads; a switch in Settings and in the game's ≡ menu turns it on or off on
  any screen, including a desktop.

## Non-goals

- Phones. The SmallScreen gate stays as it is.
- Friend play; it uses whatever mode the player has.
- Engine or rules changes. The UI still asks the engine what is legal.
- New art. Card faces still load at runtime; nothing new is committed.
- Changing the normal (rail) layout. With playmat mode off the game looks as it does today.

## Anti-goals (a failure even if it works)

- Anything a player needs that can only be reached through the rail in this mode.
- A floating panel that covers the card it is asking about, or covers End turn.
- Hidden information shown by the card detail (face-down Life, the opponent's hand, deck).
- End turn or Rewind under the iPad's home indicator or rounded corners.

## Approaches considered

- **A. No rail; everything moves onto the mat (chosen).** The board is laid out for the full
  screen; the rail's jobs move to a midline plate, a corner menu, floating prompts and a
  press-and-hold card view. Biggest cards, and the owner's literal request.
- **B. A rail that slides away.** Keep today's rail but let it hide behind an edge tab. Cheap, but
  the game still needs the rail for decisions and details, so it fails "not using the side panel
  at all".
- **C. Scale the whole page down.** Already rejected for iPad (DECISIONS, the iPad entries): small
  text and touch targets, and it does not remove the rail.

## The design (as approved in the mockups)

Mockups: the six images sent on 2026-12-22 (`playmat.html` in the session scratchpad; not
committed). In words:

### Layout

- **Sideways** (iPad landscape, e.g. 1180 × 820, 1194 × 834, 1366 × 1024): the playmat arrangement
  (board.md §1, §3.1) over the full width. Removing the rail alone does not grow cards, because
  sideways card size is set by height. So **your cost area and DON!! deck move to the left
  column**, beside your Characters and under your Life, which frees the bottom cost row. The
  opponent keeps a thin cost row at the top. Your hand still peeks from the bottom edge at 0.3
  (owner, 2026-12-02). Target: cards about 20% wider than today's 1180 × 820 layout.
- **Upright** (e.g. 1024 × 1473 effective, 1024 × 1366): a five-column grid. Opponent from the top:
  thin cost row; Trash, Deck, Leader, Stage, Life; Characters. Then the midline plate. Then yours:
  Characters; Life, Stage, Leader, Deck, Trash; thin cost row with the DON!! deck count; **the
  whole hand**, not a peek. Target: cards nearly twice today's upright size.
- The mode needs its own layout function beside `computePlaymat` / `computeStacked` in
  `app/src/play/board/layout.ts`, with `boardW = W` and no rail. If a screen is too small for
  `MIN_CARD_W` (76 px) without the rail, fall back to the normal layout.
- **Safe areas.** Add `viewport-fit=cover` and keep End turn, Rewind and the ≡ button inside
  `env(safe-area-inset-*)` (fixes BACKLOG's home-indicator note for this mode).

### The midline plate (replaces the rail header and the decision panel's End turn)

- Centre: whose turn, the turn number and the phase stepper (as today's turn plate).
- Left: the **last move** in one line. Tapping it opens the **log popover**: the recent moves,
  scrollable back to the start of the game; tap outside to close.
- Right: **End turn**, large, with today's live sub-label ("1 can attack · 3 DON!! unused"). Rewind
  sits beside it (sideways: at the right end of your Leader row; upright: at the left of the
  plate, as in the mockup).

### Decisions and prompts

- Every decision the decision panel shows today must appear on the mat. A prompt about a card
  floats **beside that card**, never over it (the floating decision panel that already exists
  when the rail is not stacked, `Game.tsx` around line 2611, is the starting point).
- A decision with no card to sit beside (mulligan, choose a number, choose from a revealed
  list, a Trigger choice, the battle maths) floats over the midline, centred, and may cover the
  opponent's side but never your Characters' action bars or End turn.
- The card action bar (PD-9), drag and targeting are unchanged.
- Toasts float near the midline.

### Card details

- **Press and hold any face-up card** (yours or the opponent's, on the board, in the hand, in
  the trash viewer, in a reveal) to see it full size: the scan large, beside it the name, type
  line, live values with their reasons, and the effect text (the dock's contents, board.md
  §3.12). The rest of the mat is dimmed. **Letting go closes it.** This replaces, in this mode,
  the long-press that pins the dock in the rail.
- A tap keeps its meaning (select and show the action bar, or answer the board's question).
- Face-down cards show nothing on hold.

### The ≡ menu (top-left corner)

Concede, Rewind, the log, Fullscreen, Settings, Home, and **Playmat mode on/off**. The legal
disclaimer the rail shows lives here as its last line (C15 needs it visible somewhere in the game).

### What is off in this mode

- **The coach** (Hint, Why, Lethal, Math, Tempo, Combos) is hidden. A player who wants it turns
  playmat mode off from the menu.

### The switch

- A per-preference localStorage setting following `app/src/art/hintOutlines.ts`'s pattern.
- Default: on when the device is a touch iPad (`navigator.maxTouchPoints > 0` and the short
  screen side ≥ 700 px, as `useTabletPortraitFit` already decides); off elsewhere.
  *Correction, 2026-12-23:* as built, the main pointer must also not be a mouse, except on an iPad, so
  touch laptops are off; large Android tablets are on (DECISIONS 2026-12-23).
- Shown in Settings (`SettingsRoute.tsx`) and in the ≡ menu; changing it in a game re-lays the
  board at once, with no reload and no change to the game state.

## Calls made after the builder check (2026-12-22; marked as Claude's, the owner may change them)

- **Which screens.** Playmat mode applies to games: Play (vs the AI), hotseat, watch and friend
  play. The tutorial, the study/review screen, drills, lines and Show me keep the rail, because
  their teaching text and actions live there. *Confirmed by the owner, 2026-12-22 ("Games only").*
- **Keyboard and screen readers.** Hold is the touch path only. Hover, focus, `I`/Enter, the kept
  card dialog and the decision list keep working; the list stays in the DOM, visually hidden, so
  screen readers and the keyboard keep their order and live region. The e2e checks the rail is
  not *shown*, not that it is absent.
- **Big decisions** (search a deck, choose from a reveal, multi-card Counter or trash picks, the
  Trigger reveal) open as a **sheet from the bottom edge**, over your hand and lower rows, scrolling
  if needed, never covering the midline plate's End turn. The battle maths stays on screen for the
  whole battle, beside the attacked card.
- **Card-size targets are aims.** The tests assert the cards are larger than the normal layout's at
  the same viewport, and record the sizes; if the sideways layout cannot fit the left cost column,
  ship the smaller gain rather than drop zones.
- **Too small.** If no playmat-mode layout fits, the normal layout shows, the switch stays on, and
  the ≡ menu says "Playmat mode needs a bigger window". Rotating mid-game re-lays the board and keeps
  the game, the selection and any open prompt.
- **Learning aids.** Hint outlines on cards stay. The Rewound and puzzle chips go on the midline
  plate. The coach and its Hint button are off, as decided.
- **Hold versus drag.** Today's rule stands: moving more than 8 px before 450 ms starts a drag;
  once the hold view is open, moving does nothing and lifting closes it. iOS's own long-press
  callout and text selection are suppressed on cards.
- **The default** is computed from the device until the player sets it; once set, it is stored and
  rotation does not change it (as `hintOutlines.ts`).
- DON!! drop targets and attack lines work wherever the zones sit; the opponent's thin cost row is
  read-only, as today.

## Decisions this overrides (record in DECISIONS.md and board.md)

- **PD-1** ("the log must always be visible", the rail as a fixed column) does not hold in playmat
  mode: the log is one tap away instead. PD-1 stands for the normal layout.
- **§3.12's long-press** pins the dock in the rail; in playmat mode it is hold-to-view, release to
  close.
- The coach being "a collapsible side panel" (PD-1's context) does not apply: the coach is off in
  this mode.

## Testing expectations

- Layout unit tests at 1180 × 820, 1194 × 834, 1366 × 1024, 1024 × 1473 and 1024 × 1366: no
  overlaps, every zone on screen, card width at least the targets above, and the fallback when
  too small.
- An e2e game played to the end with playmat mode on and the rail absent from the DOM: mulligan,
  play, attack, counter, a Trigger, End turn, Rewind, concede via the menu.
- Visual baselines for both orientations.
- Real iPad check in the Simulator (Playwright WebKit ignores the runtime viewport meta; memory
  note) for the upright fit and the safe areas.

## Left to the builder

Exact pixel values, animation, the hold delay (keep today's 450 ms unless it feels wrong), the
number of moves in the log popover, where toasts sit exactly, and how the floating prompt picks
its side of the card.
