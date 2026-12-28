# Card update workflow: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (native, task by task). Steps use checkbox syntax.

**Goal:** New English cards are noticed and playable in the simulator before release, and broken jobs reach the owner.

**Architecture:** A cited release calendar and hand-typed preview records feed `cards:update`. The engine gates unreleased cards by a date the caller passes. The data job guards what we have; a watchdog and a runbook cover the scheduled Claude sessions.

**Tech Stack:** TypeScript, vitest, React, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-24-card-update-workflow-design.md` (approved by the owner 2026-12-24, with the preview switch).

## Global Constraints

- Never commit card images or art. Preview cards have `source: 'none'`.
- `cards/data` is written only by `cards:update`.
- Rules logic only in `engine/`; the engine never reads a clock.
- Dates are `YYYY-MM-DD`, UTC. A card is unreleased while `availableFrom > today`.
- The app builds and tests pass at every commit.
- No app styling changes beyond the chip and the switch.

## Review Focus

- A preview card arrives from Limitless or optcgapi before release: it must stay gated (availableFrom comes from the calendar). Task 1.
- A saved deck or friend-play deck made before this change has no `allowPreview`: it must load and behave as off. Task 2.
- optcgapi is unreachable on a fresh CI runner with no cache: nothing we have may vanish. Task 3.
- A preview record is removed: the card must lose its `preview` flag even in printings-only mode. Task 1.
- The release date is today: the card is legal. Task 2.

---

### Task 1: Calendar and preview records

**Files:** Create `cards/releases.json`, `cards/src/release.ts`, `cards/scripts/preview.ts`, `cards/preview/README.md`, `cards/test/preview.test.ts`. Modify `cards/src/{schema,validate,coverage,index}.ts`, `cards/scripts/{update,sources}.ts`, `cards/test/{data,dsl}.test.ts`, `app/src/cards/filters.ts` (ID_PREFIX), `app/src/cards/CardBrowser.tsx` (id regex), `cards/scripts/verify-meta.ts`.

**Interfaces (produces):**
- `Card.preview?: 'revealed' | 'listed'`, `Card.availableFrom?: string`.
- `interface Product { code: string; name: string; releaseDate: string; expectedCards: number; source: string; limitless?: string }`; `releases.json` = `{ products: Product[] }`.
- `isReleased(card: { availableFrom?: string }, today: string): boolean`; `todayUtc(now?: Date): string`; `releasesWithin(products, today, days): Product[]` (in `cards/src/release.ts`, exported from `@optcg/cards`).
- `interface PreviewRecord { id, stage, name, category, colors, cost, power, counter, life, attributes, types, rarity, effectText, triggerText, keywords, block: Block | null, availableFrom?: string, source: { url, date, kind: 'official' | 'fan', language: 'en' | 'ja' } }`
- `loadPreviews(dir): Map<string, PreviewRecord>`; `applyPreviews(cards: Map<string, Card>, previews, products): { differences: string[] }` (mutates; also stamps `availableFrom` on every card of a calendar product).

- [ ] Tests (`preview.test.ts`): a record with no source card builds a valid Card (`artworks[0].source === 'none'`, `verified` only when `listed`, keywords kept); over an existing card, text and stats come from the record, artworks stay, and the difference is listed; a calendar product stamps `availableFrom` on a card that has no record; a reprint id (`OP01-016` inside an `EB-06` calendar) is not stamped; a PEB id validates; `releasesWithin` includes day 14 and excludes past dates.
- [ ] Run, see them fail: `npx vitest run cards/test/preview.test.ts`.
- [ ] Implement. `LIMITLESS_PRODUCTS` becomes `limitlessProducts()` read from the calendar's `limitless` entries (prefix = code without the dash). A product whose Limitless page lists no cards is skipped with a log line. Previews apply after overrides and before block, legality and validation. `withPrintings`: take `now` when `now.preview` or `had.preview`. `newestSet` = newest booster with a released card.
- [ ] `data.test.ts`: `newestSet` stays `'OP-18'` while nothing newer is released. `dsl.test.ts`: `expect(card.verified).toBe(!UNVERIFIED_SCRIPTED.has(id) && card.preview !== 'revealed')`. `coverage.ts`: keyword credit for `verified || preview`.
- [ ] `npx vitest run cards` passes; `npm run typecheck`; commit.

### Task 2: Release gate and the preview switch

**Files:** Modify `engine/src/{api,deck}.ts`, `app/src/decks/{store,model,DecksRoute,ImportDialog}`, `app/src/play/setup/*`, `app/src/friends/DeckPick.tsx`, `app/src/sealed/*`, `app/src/cards/{Inspector,ResultsGrid,filters}`, `server/src/{message,game-room}.ts`. Test `engine/test/rules/deck-release.test.ts`, plus the app and server suites' existing files for each surface.

**Interfaces:**
- `DeckSpec.allowPreview?: boolean`; `SavedDeck.allowPreview?: boolean`.
- `DeckIssueCode` gains `'unreleased'`; `deckIssues(deck, lookup, format, rulesOf, pool, today?: string)`; `deckErrors(deck, lookup, format, pool, today?)`. No `today` = no gate. `free` and `sealed` are never gated here.

- [ ] Engine tests: unreleased card in Standard is an `unreleased` error naming the date; same date = legal; `allowPreview` = no error; Free ignores it; unreleased Leader is caught; no `today` = no issue.
- [ ] Implement, run, commit.
- [ ] App: every `deckIssues`/`deckErrors` caller passes `todayUtc()`; the builder has a checkbox "Allow preview cards" beside Format, saved with the deck, and the card list hides unreleased cards unless it is on; a "Preview · <Mon D>" chip (plus "text may change" when `revealed`) in the Inspector and on tiles; Sealed offers no unreleased set; random and AI card pools use released cards only. Tests in the existing files for store (old deck loads with it off), model and setup check.
- [ ] Server: the deck message keeps `allowPreview`; the room passes today. Server test: a preview deck is `bad-deck` without the switch and accepted with it. `npm run test:server`.
- [ ] Full `npm test`, `npm run build`, commit.

### Task 3: Guards for the data job

**Files:** Create `cards/scripts/guard.ts`, `cards/test/guard.test.ts`. Modify `cards/scripts/{update,sources}.ts`, `.github/workflows/update.yml`, `scripts/update-pr.sh`, `scripts/cards-pr-body.ts`.

**Interfaces:** `guard(input: { prev: Map<string, Card>, next: Map<string, Card>, fatals: string[], scripted: Set<string>, rows: { before: number; now: number } }): { cards: Map<string, Card>; kept: string[]; skipped: string[]; heldText: string[]; degraded: string | null }`. Constants `MAX_CHANGED = 25`, `MAX_ROW_LOSS = 0.02`. Flag `--guard`.

- [ ] Tests: a card with a fatal row keeps its previous record; a missing card is kept; a new card with a fatal is skipped while other new cards enter; a scripted card's changed text is held (listed in `heldText`); 26 changed cards → `degraded`, every existing card unchanged, new cards in; empty `next` (source down) keeps everything; a preview card's text is taken.
- [ ] Implement. With `--guard` no fatal stops the run; a source that fails to load is a warning with no rows. `applyOverride` problems (stale or orphaned) keep the previous record. Legality is recomputed for kept cards, so ban edits still apply.
- [ ] `update.yml`: cron `17 6 * * 1,4`; the cards job runs `cards:update -- --refresh --guard`. `update-pr.sh`: exit 1 when `gh pr create` fails; add `cards/preview` is not needed (the job never edits it).
- [ ] Verify: `npm run cards:update -- --guard --dry-run` against the good cache ends with exit 0. Commit.

### Task 4: Watchdog, due check, runbook, docs

**Files:** Create `scripts/card-watchdog.ts`, `scripts/cards-due.ts`, `cards/preview/deferred.json`, `.github/workflows/card-watchdog.yml`, `cards/test/watchdog.test.ts`, `docs/runbooks/card-preview.md`, `docs/adr/0018-card-previews.md`. Modify `package.json`, `docs/{STATUS,DECISIONS}.md`, `docs/runbooks/new-set.md`.

**Interfaces:** `evaluate(input: { today: string; lastDataSuccess: string | null; lastSessionRun: string | null | undefined; products: Product[]; cards: Card[]; scripted: Set<string>; deferred: Set<string> }): string[]` (`undefined` lastSessionRun = sessions not set up yet, not a problem; `null` = set up but never run).

- [ ] Tests: data success 6 days old → one line; 5 days → none; session silent 6 days → line; release in 10 days with 40 of 68 and 35 scripted → the line "EB-06 in 10 days: 40 of 68 in, 35 scripted"; deferred cards do not count; all well → `[]`.
- [ ] Implement; the wrapper reads `gh run list` and the "Card update log" issue's comments by the repo owner, and opens, updates or closes the issue "Card updates need attention".
- [ ] `cards:due` exits 0 when a release is within 14 days, else 1.
- [ ] Write runbook (the nine steps of spec §6, with commands), ADR 0018, DECISIONS, STATUS. Commit.

### Task 5: Checks, review, trial

- [ ] `npm run lint`, `npm test`, `npm run test:server`, `npm run build`; e2e for the deck builder and setup specs on a free `E2E_PORT`.
- [ ] One fresh reviewer on the whole branch; fix what it confirms.
- [ ] Trial on EB-06 by the runbook: record which sources read, cards typed, scripted, tested, time, failures in `docs/research/eb06-preview-trial.md`. Commit. No push without the owner's yes.
