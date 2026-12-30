# Deck builder and card details: plan

**Spec:** `docs/superpowers/specs/2026-12-30-deck-builder-and-card-details-design.md`. Carried out in one session by the same author, so tasks name decisions and tests, not code.

**Constraints:** no push. No card art in the repository. Rules only in `engine/`. The app runs at every commit. Targets 44 px on touch.

## Review focus

- A text of 474 characters on a 320 × 568 phone: every line can be reached, close stays.
- A card with 14 printings: no second scroller, close stays.
- The last copy removed from details: the window stays open on that card with 0.
- A sheet open when the opponent attacks: one press shows the question.
- A finger that holds and then lifts: the sheet stays, and the lift presses nothing in it.

## Tasks

- [x] 1. `cards/CardWords.tsx`, `cards/CardFacts.tsx` (`CardText`, `Numbers`), shared by the site and the game. Unit tests: tags on their own line, trigger, no effect.
- [x] 2. `cards/Inspector.tsx`, `cards/Printings.tsx`, `cards/details.css`; scroll lock for every modal window. Tests: `e2e/details.spec.ts` (swipe to the end, page still, close in view, versions).
- [x] 3. `decks/DeckPreview.tsx` on the same window; "4 in this deck" in deck, guide and matchup.
- [x] 4. `decks/builder/*`: header, menu, filters, grid, rows, tabs. Pure parts in `decks/builder/filters.ts` with unit tests.
- [x] 5. Game: `Dock.tsx` body, sheet, `matDock`, `MatHold` opens and keeps, name in the bar.
- [x] 6. Training: the same body in `Guide.tsx`; the sheet on phones; drills.
- [x] 7. Update old tests to the new rules; full unit, browser and size checks; Safari in the simulator; look at every screen.
