# The side panel is a stack

Approved by the owner on 2026-12-22 ("I approve the stack"), with one addition: "we need
collapsable sections ... There needs to be a way to minimize and/or remove things."

## Why

Card details open at one fixed place in the side panel, over whatever is there. That place was
chosen for the event log. The tutorial's step card, the Study and Watch panels and the open coach use
the same place, so reading a card hides them. On an 1180 × 820 iPad the details cover the step's
title, its explanation and the start of "Do this".

## What it does

- The panel is a column: card details, event log, coach, then what the player must read or answer
  (the tutorial step, the decision, the Study or Watch panel), with its buttons at the foot.
- Opening card details moves the sections below it down. Nothing is drawn over another section.
- What gives way, in order: the log shrinks, then goes; the open coach shrinks (its text scrolls);
  the tutorial step's explanation folds; card details lose their picture, then their text scrolls.
- What never gives way: "Do this", the step's buttons, a decision and its buttons.
- Every section can be minimized to its title bar. The log, the coach and card details can also be
  removed; the game menu lists them, ticked when shown, to bring them back. The tutorial's step and
  the Study and Watch panels can be minimized but not removed. The decision panel stays: it holds
  End turn, and most prompts are on the board.
- Minimized and removed sections are remembered on this device. A minimized tutorial step opens
  again at the next step. Asking for a card's details (Details, `I`, press and hold) brings the
  section back if it was removed or minimized.
- In portrait the panel is under the board and has two columns. Details share the left column with
  the log and coach; Study and Watch move beside the details.

## Not in it

Playmat mode, which has no side panel. The board, and prompts on the board: unchanged. Card details
stay off the board (owner, 2026-12-09, D2).

## Approaches

1. **The stack** (picked): one function gives every section its place, so none can overlap.
2. Details over the board: undoes D2, and hides cards.
3. Move only the tutorial's text: leaves Study, Watch and the coach as they are.

## How

- `app/src/play/rail/stack.ts`: a pure function from the panel's height, each section's state and
  measured needs to one rectangle per section. `Game.tsx` draws what it returns.
- `app/src/play/rail/sections.ts`: open, minimized or removed, per section, in `localStorage`.
- Unit tests: for every panel height and combination of states, no two sections overlap and the
  must-read section keeps the height it needs.
- `app/e2e/rail-stack.spec.ts`: opens card details on every tutorial step, in a game with the coach
  open, while defending, and in Study and Watch, at 1280 × 720, 1180 × 820, 1920 × 1080 and portrait.
  It fails if any instruction or button is covered.

## Plan

1. `stack.ts` and `sections.ts` with unit tests.
2. The browser test, failing on today's build.
3. `Game.tsx`, `Dock.tsx`, `Rail.tsx`, the step card and the menu.
4. The existing suites, `docs/design/board.md` §3.12, `DECISIONS.md`, `STATUS.md`, changelog.
