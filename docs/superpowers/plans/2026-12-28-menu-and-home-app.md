# Menu and home: app plan

> **For agentic workers:** built natively with superpowers:executing-plans, one task per commit, with
> one independent review at the end. Steps use checkboxes.

**Goal:** the approved three-item menu and the face-off home, in the app, on `claude/menu-and-home`.

**Architecture:** one `FaceOff` component is both `/` (lazy, after the first paint) and `/play` (inside
`PlayRoute`). What it opens with, its lists and its lines are pure functions in `faceoff/model.ts`. From
`/`, Play loads the game while the VS shows, then hands the ready controller to `/play`.

**Tech stack:** React, TypeScript, Vite, vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-28-menu-and-home-design.md`. **Pictures:** Figma, page "Menu
and home" (approved 2026-12-28).

## Global constraints

- Initial JS at most 100 KB gzipped; the Play route at most 227 KB.
- No card images in the repository. Deck legality only from `checkSetupDeck`.
- No address changes; every setup parameter keeps its meaning.
- One yellow button on the home screen. Targets at least 44 px. 320 ms motion, none without `.fx`.
- Watch keeps `SetupFlow` and `DeckPicker`.
- Commit on the branch only: no push and no pull request without the owner's yes.

## Decisions the spec left open

- A link with `start=1` that names no level or opponent keeps today's defaults (Warlord, Kaido), so
  shared links do not depend on what a browser remembers. Without `start=1` they are remembered ones.
- From `/`, the game's address is `/play?p1=…&p2=…&opp=…` with no `start=1`: a reload, or New game,
  shows the face-off with the same two decks.
- An open list is one history entry (`history.state.panel`); game options replace it, so Back always
  returns to the face-off.
- The first favorite is today's main deck, the built-in Franky included.
- The footer keeps its full notice (PROMPT.md requires the wording), not Figma's shorter one.

## Review focus

1. Junk or old values in storage: the home opens with the built-in deck, never a blank page.
2. A favorite or remembered deck that was deleted: left out of the lists, and the fallback deck opens.
3. Play pressed twice, or a list opened while the game loads: one game starts.
4. Browser Back with a list open closes the list and stays on the page; a reload keeps it usable.
5. A slow or failed card load: Play is off with a reason and Retry works; the opponent does not swap
   after the screen has settled.

## Tasks

### 1. What is remembered: `decks/homeDeck.ts`, `decks/favorites.ts`

Produces `getHome(): {deck: string; opponent: string | null; tier: Tier}`, `pickDeck(id)`,
`pickOpponent(id)`, `pickTier(t)`, `useHome()`; `getFavorites(): readonly string[]`,
`toggleFavorite(id)`, `useFavorites()`. Keys `optcg.home.v1`, `optcg.favorites.v1`; both fall back to
`optcg.mainDeck.v1`. `decks/mainDeck.ts` keeps only the old key and default.

- [ ] Tests `app/test/home-store.test.ts`: seeding from the main deck, newest last, toggling off the
  seed stays off, junk JSON, blocked storage. Then implement and commit.

### 2. The menu and the tabs: `Header.tsx`, `decks/LibraryTabs.tsx`

`navItems` is Play, Decks, Learn, My games, Settings; `isCurrent` follows the spec's table.
`LibraryTabs({current: 'decks' | 'meta' | 'cards'})` is a `nav` named "Library" whose current link is
inside the page's `h1`.

- [ ] Rewrite the nav block of `app/test/m9-routes.test.ts` for every path in the table. Implement;
  put the tabs on the three pages. Commit.

### 3. The face-off's rules: `play/faceoff/model.ts`

`opening(url, home, games)`, `suggestOpponent(deckId, games)`, `deckRows`, `opponentRows`,
`matches(row, find)`, `homeLine(progress, welcome, lastGame)`, `recordWith`, `recordAgainst`,
`levels`. `SetupChoice`, `fromUrl`, `queryOfChoice` and the opponents' copy move to `setup/choice.ts`.

- [ ] Tests `app/test/faceoff-model.test.ts` for each rule in the spec's two "Changing" sections, the
  defaults and the bottom-left line. Implement and commit.

### 4. The screen: `play/faceoff/FaceOff.tsx`, `Panel.tsx`, `faceoff.css`, `HomeFaceOff.tsx`

`FaceOff({onStart(choice), starting, error})`. `PlayRoute` exports `startGame` and takes a ready game
from `play/handoff.ts`; `play/load.ts` holds the preloaded route so there is no blank frame.

- [ ] Rewrite `slice8-home`, `slice10-setup`, `sliceE-find-deck` and `main-deck` specs for the new
  screen, including the review-focus cases. Implement; remove `QuickPlay` and `MainDeckCard`. Commit.

### 5. Decks, Meta, favorites, My games

Star on Decks and the preview; "Matchup plans"; Decks as cards and Meta as a table as drawn; Reviews
renamed with the side column; "main deck" words removed from Settings, Train and Progress; the
card-data line on About; "Start the tutorial again" on Learn.

- [ ] Rewrite the affected specs with the change. Commit.

### 6. Check

- [ ] Typecheck, lint, format, unit tests, contrast, build and caps; affected e2e at all sizes; axe on
  every new state; 320 px; compare with Figma in the preview; one independent review.
- [ ] `DECISIONS.md`, `STATUS.md`, `DESIGN.md`. Commit.
