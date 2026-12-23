# Playmat Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A game screen with no rail: the whole game (every decision, card detail, End turn, Rewind, log, concede, settings, home) played by touch on the playmat, on by default on touch iPads.

**Architecture:** A new pure layout function `computeMat` (own file, beside `computePlaymat` / `computeStacked`) lays the board over the full window, sideways or as a five-column upright grid, and returns `null` when cards would drop under `MIN_CARD_W`, so `computeLayout` falls back to today's layout. `Game.tsx` gets a `matOn` flag (preference ∧ allowed screen ∧ layout fits); when on, the rail is rendered visually hidden (its decision list and log stay in the DOM for keyboard and screen readers) and new mat pieces carry the jobs: a midline plate, a ≡ menu, floating prompts and a bottom sheet, and a press-and-hold card view. Engine untouched; the UI still asks the engine what is legal.

**Tech Stack:** TypeScript, React 19, Vite, Vitest (`app/test`), Playwright (`app/e2e`, projects `720p` and `1080p`), iOS Simulator for the real iPad check.

**Spec:** `docs/superpowers/specs/2026-12-22-playmat-mode-design.md` (approved by the owner; read it and the "Calls made after the builder check" section first). Also `docs/design/board.md` §1, §3.1, §3.12, PD-1, PD-9.

## Global Constraints

- Rules logic lives only in `engine/`. No engine, `ai/` or network (friend play) code is touched.
- Never commit card images or Bandai art. Tests serve the 1×1 PNG via `serveArt` (`app/e2e/game-support.ts`).
- The app builds and runs at every commit; playmat mode is dark-launched until Task 11: until then the device-based default is switched off by one constant (`DEVICE_DEFAULT_ON = false` in `playmatMode.ts`), so only a stored 'on' turns the mode on and each commit keeps today's behavior.
- Normal (rail) layout unchanged when the mode is off. Snapshot and layout tests for it must stay green untouched.
- `MIN_CARD_W` = 76 px; the mode falls back to the normal layout when it cannot keep it.
- Hand peeks at 0.3 sideways (`PLAYMAT_HAND_PEEK`); upright shows the whole hand.
- Hold delay 450 ms, drag threshold 8 px (today's rule). Hold shows face-up cards only.
- Mode applies to Play (AI), hotseat, watch and friend play only. Tutorial, study/review, drills, lines and Show me keep the rail. Coach off in the mode.
- Preference: localStorage, pattern of `app/src/art/hintOutlines.ts`. Default on iff `navigator.maxTouchPoints > 0` and short screen side ≥ 700 px; once set it is stored and wins.
- Safe areas: `viewport-fit=cover`; End turn, Rewind and ≡ inside `env(safe-area-inset-*)`.
- Copy: American English, plain words. Fallback note text is exactly "Playmat mode needs a bigger window". Menu switch label "Playmat mode".
- Commit trailer: `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Stage named paths only. Do not change the git email. Never touch `claude-code-prompt-design-revisions-2026-12-09.md`.
- Browser tests use a `reviewN.localhost` host (`review14` is next free), never `localhost:5173` (the owner's saved sealed event).
- Run `npm ci` in this worktree before anything (do not symlink `node_modules`).

## Review Focus

Failure modes the spec implies that no feature task would otherwise test, most likely first:

1. **Rotating mid-game** with a prompt open and a card selected: the game, selection and prompt survive; the board re-lays (Task 4 pins the layout side; Task 12 the e2e).
2. **Result screen** (win, lose, draw, concede): the rail's result panel, Rematch, New game and Home must still be reachable on the mat (Task 7).
3. **Hotseat veil and curtain** with the whole hand shown upright: a veiled hand stays hidden; the pass-the-device curtain covers the mat (Task 6).
4. **Opponent's turn and AI thinking**: End turn is disabled (not hidden), the plate says who is thinking; Rewind disabled when `canRewind` is false (Task 5).
5. **Hold on hidden things** (face-down Life, opponent's hand, either Deck, a face-down reveal) shows nothing and still allows a drag/tap (Task 9).

Each has its test inside the named task.

---

## Rulings from the pre-flight scan (these win over the task text below)

1. **`matOn` is not circular.** `matWanted` = `playmat` prop ∧ `usePlaymatMode()` ∧ not study, tutorial or drill. `L = computeLayout(w, h, matWanted ? { mat: safe } : undefined)`. `matOn = !!L.mat`. The fallback is `L.matFallback`.
2. **Upright, a rested card would overlap its neighbor.** The approved mockup has 158 × 221 cards in columns about 200 px apart, and a rested card is drawn 221 px wide. So `Layout` gets `restScale?: number` (absent = 1): upright, a rested card is drawn turned **and** scaled to fit its column with the tag gutter kept, `min(1, (pitch - gap - tagGutter) / h)`. Upright slots are column-wide, not `h × h`; `Board` centers or left-aligns the card in the slot so the tags beside it fit in a gutter of at least 16 px. Sideways keeps today's `h`-wide slots, gutter and full-size rested cards, which fit.
3. **Upright size targets.** Today's upright card is 94 px at both sizes. Test: at least 1.6 times at 1024 × 1473 (aim 158 px), at least 1.4 times at 1024 × 1366. Sideways today is 83, 84 and 97 px at 1180 × 820, 1194 × 834 and 1366 × 1024; aim for 1.2 times, assert larger, record the real numbers.
4. **Sideways geometry.** Your left column holds the cost area (beside your Characters), the DON!! deck and your Life (beside your Leader row). "Under your Life" in the spec means this column; exact order is the builder's. The opponent's side stays mirrored (owner's D3, 2026-12-10): their Life on the right, their Deck and Trash on the left.
5. **`viewport-fit=cover` is set at run time, only while the mat is on**, by the hook that sets `width=1024`, and removed when it goes off or the game unmounts. `app/index.html` is not changed, so every other screen stays as it is.
6. **The `playmat` prop** is passed by `PlayRoute` (AI and hotseat) and `WatchRoute`. Friend play gets it when its route lands; its session is told by note, and its files are not edited here.
7. **Browser tests** use the Playwright config's own server and fresh contexts, which never touch the owner's saved event. The `review14.localhost` host is for hand-driven checks only.
8. **Baselines** need a push (they are made by a CI workflow), so Task 12 commits the visual specs only; the baselines wait for the owner's OK to push.
9. **Review Focus tasks:** rotation is Task 10; result, Task 7; hotseat veil, Task 6; opponent's turn, Task 5; hold on hidden cards, Task 8.
10. **Commit trailer** names the current model: `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
11. Dialogs that place themselves by the rail (game menu, trash viewer, Why, rewind list, drag layer) must place themselves on the mat when `L.mat` is set. Task 6 owns this.
12. **After the merge of main (side panel stack, 2026-12-22)** the mat's layout lives in its own lazy chunk: call `layoutOnMat(w, h, safe)` from `matLayout.ts`. Every `computeLayout(..., { mat })` below means that call; `Layout.mat` and `matFallback` are unchanged. The Play route's cap is 222 KB.

---

## File Structure

- Create `app/src/art/playmatMode.ts`: preference store and hook.
- Create `app/src/play/board/matLayout.ts`: `computeMat`, `MatRects`.
- Modify `app/src/play/board/layout.ts`: export `RATIO`; `Layout.mat?`; `computeLayout` option.
- Create `app/src/play/mat/MatPlate.tsx`, `MatMenuButton.tsx`, `MatHold.tsx`, `MatSheet.tsx`, `mat.css`: the on-mat pieces.
- Modify `app/src/play/game/Dock.tsx`: export `DockBody` (extraction only).
- Modify `app/src/play/game/Game.tsx`: `matOn` wiring; `playmat` prop. Modify `app/src/play/PlayRoute.tsx`, `app/src/watch/WatchRoute.tsx` to pass `playmat`.
- Modify `app/src/play/game/Dialogs.tsx` (menu items), `app/src/settings/SettingsRoute.tsx` (switch), `app/index.html` (viewport-fit).
- Tests: `app/test/playmat-pref.test.ts`, `app/test/mat-layout.test.ts`, `app/test/head.test.ts` (extend), `app/e2e/playmat.spec.ts`, `app/e2e/visual/playmat.spec.ts`.
- Docs: `docs/DECISIONS.md`, `docs/design/board.md`, `docs/STATUS.md`.

---

### Task 1: The preference

**Files:** Create `app/src/art/playmatMode.ts`; Test `app/test/playmat-pref.test.ts`.

**Interfaces:**
- Produces: `DEVICE_DEFAULT_ON = false` (flipped in Task 11); `PLAYMAT_KEY = 'optcg.playmat.v1'`; `defaultPlaymatMode(env: { touchPoints: number; screenW: number; screenH: number }): boolean`; `getPlaymatMode(): boolean`; `setPlaymatMode(next: boolean): void`; `usePlaymatMode(): boolean`; `playmatIsSet(): boolean`.

- [ ] **Step 1: Failing tests** (jsdom/`window` stub as `hintOutlines`' tests do):
  `defaultPlaymatMode({touchPoints:5,screenW:820,screenH:1180})` is true; `{touchPoints:0,...}` false; `{touchPoints:5,screenW:390,screenH:844}` (phone) false; `{touchPoints:5, screenW:700, screenH:1000}` true, `screenW:699` false.
  `getPlaymatMode()` follows the default until `setPlaymatMode(false)`; after that returns false and `localStorage['optcg.playmat.v1'] === 'off'` regardless of the default; `playmatIsSet()` flips true. A `storage` event for the key updates subscribers.
- [ ] **Step 2: Run** `npx vitest run app/test/playmat-pref.test.ts`. Expected: FAIL, module missing.
- [ ] **Step 3: Implement** in the `hintOutlines.ts` shape (module cache, listeners, `useSyncExternalStore`, server snapshot `false`). The default reads `navigator.maxTouchPoints` and `window.screen` lazily on first `get`.
- [ ] **Step 4: Run again.** Expected: PASS.
- [ ] **Step 5: Commit** `git add app/src/art/playmatMode.ts app/test/playmat-pref.test.ts` — "feat(play): playmat mode preference".

### Task 2: Sideways layout

**Files:** Create `app/src/play/board/matLayout.ts`; Modify `app/src/play/board/layout.ts` (export `RATIO`, add `mat?: MatRects` to `Layout`); Test `app/test/mat-layout.test.ts`.

**Interfaces:**
- Produces: `interface MatRects { plate: Rect; last: Rect; endTurn: Rect; rewind: Rect; menu: Rect; centre: Rect; sheet: Rect; hold: Rect }` (all in window coordinates; `centre` is the floating-prompt area over the midline; `sheet` is the bottom-sheet area above the hand's peek line and below the plate; `hold` the full-card view area);
  `interface Safe { top: number; right: number; bottom: number; left: number }`;
  `computeMat(W: number, H: number, safe?: Safe): Layout | null`. Returned `Layout` has `rail: { x: W, y: 0, w: 0, h: 0, stacked: false, ... }` (zero-size, other fields as `computeRows` fills them), `boardW = W`, `arrangement: 'playmat'`, `mat` set.

- [ ] **Step 1: Failing tests** for `[1180,820]`, `[1194,834]`, `[1366,1024]` (a helper `check(L)` is shared with Task 3): `L` not null; `L.boardW === W`; `L.mat` present; every zone rect inside `[0,W]×[0,H]` minus safe; no two of {opp/me leader, stage, deck, trash, donDeck, cost, life, chars[], mat.plate, mat.endTurn, mat.rewind, mat.menu} overlap; `L.card.w >= 76`; `L.card.w > computeLayout(W,H).card.w` and the actual width is `console.info`-recorded; **me.cost and me.donDeck lie left of `me.chars[0]`'s column** (left of the leftmost Character slot's tag gutter); hand peeks: `L.hand.y + L.hand.h <= H - safe.bottom`; `mat.endTurn` right edge ≤ `W - safe.right`, bottom ≤ `H - safe.bottom`. A second case with `safe={top:24,right:0,bottom:20,left:0}` at 1194×834 keeps everything inside. `computeMat(300, 300)` is `null`.
- [ ] **Step 2: Run** `npx vitest run app/test/mat-layout.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement sideways `computeMat`.** Start from the `computePlaymat` body: same row stack except **no `yMyE` cost row** (your cost area and DON!! deck go in the left column under your Life, beside your Characters; Life is already the left column) and the opponent keeps a thin cost row (`E = 0.4`). Search the biggest `w` ≥ 76 with the vertical budget `4h + e + hand peek + fixed` and the horizontal fit including the left column (`colW`, cost sized to hold a DON!! count and cards; at least `0.9 * w` wide). If sideways cannot fit the left column at 76 px, return null (the spec's "ship the smaller gain rather than drop zones" is met by trying `gutters` down to 0 first, as `computePlaymat` does). Plate: `mid` band, centre = turn plate, `last` at its left, `endTurn` at its right (min 44 px tall, ≥ 160 px wide), `rewind` at the right end of your Leader row. `menu` is a 44×44 rect at top-left inside safe insets, and the layout reserves it so nothing overlaps.
- [ ] **Step 4: Run** the test. Expected: PASS for the three sideways sizes.
- [ ] **Step 5: Commit** named files — "feat(play): playmat mode sideways layout".

### Task 3: Upright layout

**Files:** Modify `app/src/play/board/matLayout.ts`; Test `app/test/mat-layout.test.ts`.

**Interfaces:** Consumes `computeMat`. `computeMat` now branches on `H > W`.

- [ ] **Step 1: Failing tests** for `[1024,1473]` and `[1024,1366]` using the same `check(L)` plus: five-column grid, so each row's five zones share the same five x positions (`opp`: Trash, Deck, Leader, Stage, Life left to right; `me`: Life, Stage, Leader, Deck, Trash; Characters five columns); the **whole hand** (`L.peek === false`, `L.hand.h >= L.card.h`, hand rect inside the window); `L.card.w > computeLayout(W,H).card.w * 1.6` (target near 2×; record the real ratio); the thin cost rows exist for both sides with the DON!! deck count in yours; `mat.rewind` lies left of the plate's centre (upright placement).
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the grid: column pitch `(W - 2*margin - safe) / 5`, `w` from the column, `h = round(w * RATIO)`, rows top to bottom as the spec lists them; reduce `w` until the vertical sum (including plate and the whole hand) fits; null below `MIN_CARD_W`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** — "feat(play): playmat mode upright layout".

### Task 4: Wire into `computeLayout`, with fallback

**Files:** Modify `app/src/play/board/layout.ts`; Test `app/test/mat-layout.test.ts`; `app/test/layout.test.ts` stays untouched and green.

**Interfaces:** Produces `computeLayout(W: number, H: number, opts?: { mat?: Safe | true }): Layout & { matFallback?: boolean }`. With `opts.mat`: `computeMat(...)` if non-null; else the normal layout with `matFallback: true`.

- [ ] **Step 1: Failing tests:** with `mat: true` at 1180×820 returns `arrangement 'playmat'` and `mat` set; at a window too small for the mat but big enough for the normal layout (find one by search in the test: the largest `W` where `computeMat(W, 640)` is null while `computeLayout(W, 640).supported`; assert it) returns the normal layout with `matFallback === true`; without opts the result is deep-equal to today's for the 1280×720 table (existing test).
- [ ] **Step 2: Run; FAIL. Step 3: Implement. Step 4: Run all of `app/test/layout.test.ts app/test/mat-layout.test.ts`; PASS.**
- [ ] **Step 5: Commit** — "feat(play): computeLayout takes the mat option and falls back".

### Task 5: Game wiring, hidden rail, midline plate

**Files:** Create `app/src/play/mat/MatPlate.tsx`, `app/src/play/mat/mat.css`; Modify `app/src/play/game/Game.tsx`, `app/src/play/PlayRoute.tsx`, `app/src/watch/WatchRoute.tsx` (pass `playmat`), `app/index.html`, `app/test/head.test.ts`; Test `app/e2e/playmat.spec.ts` (new).

**Interfaces:**
- Produces: `Game` prop `playmat?: boolean` (default false; true only from PlayRoute and WatchRoute: check where friend play mounts `Game` — if through PlayRoute it inherits; if not, tell the owner, do not edit network code).
  `matOn = playmat && usePlaymatMode() && !studyRail && !tutorialOn && !drillSlot && L is not a fallback`. For testing, the e2e seeds `localStorage['optcg.playmat.v1']='on'` through `page.addInitScript`.
  `MatPlate({ rect: MatRects; turnChip: string; phaseStepper: ReactNode; last: string | null; onLog(): void; endTurn: { label: string; sub: string; disabled: boolean; onPress(): void }; chips: ReactNode })` and `useSafeInsets(): Safe` (reads a hidden probe element with `padding: env(safe-area-inset-*)`).

- [ ] **Step 1: Failing tests.** Unit (`head.test.ts`): index.html's viewport meta contains `viewport-fit=cover`; `useTabletPortraitFit`'s `width=1024` value also does (export the two strings or test through the DOM). e2e `app/e2e/playmat.spec.ts`, host `review14.localhost`, mode seeded on, `startGame(page,'scenario=late&seed=7&speed=step')`: `.mat-plate` visible; the `.rail` element is not shown (bounding box ≤ 1 px, class `mat-rail`) while `#decision` and the log live region remain in the DOM; `[data-testid=end-turn]` inside the viewport's safe area; cards wider than the same page with the mode off.
- [ ] **Step 2: Run** `npx playwright test app/e2e/playmat.spec.ts --project=720p`. Expected: FAIL.
- [ ] **Step 3: Implement.** (a) `index.html` and the portrait fit: add `viewport-fit=cover` to both content strings. (b) `Game.tsx`: compute `L` with `computeLayout(vp.w, vp.h, matOn ? {mat: insets} : undefined)`; when `matOn`, the rail div gets class `mat-rail` (visually hidden, still rendered, unchanged children order) and `coachRoom` is false. (c) `MatPlate` renders over `mat.plate`: turn chip and phase stepper (reuse the existing turn-plate/phase pieces), `last` one-line last move (from `lines`), End turn with the live sub-label the decision panel computes today (extract that string builder, do not duplicate), Rewind beside/at left per layout with `disabled` when `!ctl.canRewind()`; End turn `disabled` (not hidden) when it is not your Main phase. The AI-thinking text from `ctl.thinking` shows on the plate. Rewound and puzzle chips go in `chips`. (d) The e2e test passes.
- [ ] **Step 4: Run** the e2e and `npx vitest run app/test/head.test.ts`. Expected: PASS. Run `npm run typecheck`.
- [ ] **Step 5: Add Review Focus 4 test:** on the opponent's turn the End turn button is `disabled` and the plate names who is thinking; Rewind disabled at game start. **Commit** — "feat(play): midline plate and hidden rail in playmat mode".

### Task 6: ≡ menu, log popover, settings switch

**Files:** Create `app/src/play/mat/MatMenuButton.tsx`; Modify `app/src/play/game/Dialogs.tsx` (the `menu` dialog: add "Playmat mode" switch and the disclaimer as last line, `DISCLAIMER` from `Rail.tsx`; add the log popover as a new dialog kind `matlog`), `app/src/settings/SettingsRoute.tsx`, `app/src/play/game/Game.tsx`, `app/e2e/playmat.spec.ts`.

**Interfaces:** Consumes `usePlaymatMode`, `setPlaymatMode`. Produces dialog kind `{ kind: 'matlog' }`: a scrollable list of `lines` from the first move, closing on tap outside or Escape. `MatMenuButton({ rect: Rect; open: boolean; onOpen(): void })`, an `aria-label="Game menu"` button.

- [ ] **Step 1: Failing e2e:** the ≡ button at top-left opens the menu; it lists Concede, Rewind, Log, Fullscreen, Settings, Home, a "Playmat mode" switch (checked) and the disclaimer text last; toggling the switch off re-lays the board at once (no navigation, `data-ai-turns` and the log unchanged, `.rail` back); tapping the last-move line on the plate opens the log popover whose first row is the first move of the game; tapping outside closes it. Settings page has the same switch bound to the same store (`page.goto('./settings')`, toggle, back to a game, mat state follows). Review Focus 3: with `hotseat=1` the curtain covers the mat and a veiled hand's cards are not readable (`g.hand veil` test ids the hotseat specs already use in `app/e2e/hotseat-leaks.spec.ts`).
- [ ] **Step 2: Run; FAIL. Step 3: Implement** (reuse the existing menu dialog's focus handling; Concede still confirms; the switch is a real `role="switch"`). **Step 4: Run; PASS.**
- [ ] **Step 5: Commit** — "feat(play): menu, log popover and settings switch for playmat mode".

### Task 7: Prompts on the mat, big decisions as a bottom sheet, result

**Files:** Create `app/src/play/mat/MatSheet.tsx`; Modify `app/src/play/game/Game.tsx` (`floatDec`, `choreFloat`, `decisionPanel` placement, `ctl.toast`); Test `app/e2e/playmat.spec.ts`.

**Interfaces:** Consumes `FloatAt`, `decisionPanel(float, rest)` (Game.tsx ~2246), `FLOAT_KINDS`. Produces `type MatPlace = 'beside' | 'centre' | 'sheet'` and `placeFor(g: GameUi): MatPlace` (a pure function exported from `Game`'s module neighbors, e.g. `app/src/play/mat/place.ts`, so it is unit-testable): card-targeted prompts `'beside'` (today's `floatAnchor`); mulligan, choose-number, Trigger choice, battle maths `'centre'` (battle maths stays on screen the whole battle beside the attacked card: `'beside'` with `avoid` of attacker and target, as today); deck search, reveal choice, multi-card Counter or trash picks, the Trigger reveal `'sheet'`; the result panel `'centre'` with Rematch, New game, Home.

- [ ] **Step 1: Failing tests.** Unit `app/test/mat-place.test.ts`: `placeFor` returns each of the three for one representative `ui.kind`/`legal.kind` each (read the kinds from `legal.ts`). e2e: with the mode on, every decision kind a short scripted game meets (mulligan Keep, attack, Counter, a Trigger via `scenario=` seeds the existing e2e files use, End turn) shows its prompt inside `.board` rect, never overlapping `[data-testid=end-turn]`, and a `'beside'` prompt never overlaps its card's rect (`boundingBox` intersection empty); a sheet prompt's rect stays below `mat.plate`'s bottom. Review Focus 2: concede from the menu ends the game and the on-mat result offers Rematch and Home (both reachable, tappable). Toasts sit within 120 px of the midline's y.
- [ ] **Step 2: Run; FAIL. Step 3: Implement.** Floating placement for all `kind`s when `matOn` (so `floatDec` ignores the `FLOAT_KINDS` filter), the sheet wrapper for `'sheet'`, `choreFloat` on (by-hand steps float), toasts re-anchored on `L.mat.plate`. The hidden rail still receives `decisionPanel(undefined)` for the keyboard path. **Step 4: Run; PASS.**
- [ ] **Step 5: Commit** — "feat(play): prompts, sheet and result on the mat".

### Task 8: Hold to view

**Files:** Modify `app/src/play/game/Dock.tsx` (extract `DockBody`, no behavior change); Create `app/src/play/mat/MatHold.tsx`; Modify `app/src/play/game/Game.tsx` (the long-press effect at ~1749), `app/src/play/mat/mat.css`; Test `app/e2e/playmat.spec.ts`, existing dock tests unchanged.

**Interfaces:** Produces `DockBody({ state: DockState })` (the scan, name, type line, live values with reasons, effect text, as the dock shows now) and `MatHold({ state: DockState; rect: Rect })`: the scan large beside the text, everything else dimmed (`.mat-hold-dim`), `pointer-events: none` so lifting is seen by the board's `pointerup`.

- [ ] **Step 1: Failing e2e** (hasTouch context, dispatch `pointerdown` with `pointerType:'touch'` as `drag-feel.spec.ts` does): holding 450 ms on your Leader shows `.mat-hold` with its name and effect text and dims the rest; `pointerup` removes it; moving 20 px before 450 ms starts a drag and no hold; once open, moving does nothing and lifting closes; hold on the opponent's face-up Character works; **Review Focus 5:** hold on a face-down Life card, the opponent's hand card, and either Deck shows no `.mat-hold`; with the mode off the old long-press (pinned dock) is unchanged; the `.bc` has `-webkit-touch-callout: none` and `user-select: none` in mat mode. Hold in the trash viewer and a reveal also works.
- [ ] **Step 2: Run; FAIL. Step 3: Implement.** In mat mode the existing effect sets `holding = handle` instead of `openMenu(h,false)`, clears on `pointerup`/`pointercancel`, and keeps the click-swallow after lift. Hidden-information check goes through the same `ctl`/view accessor the hover preview already uses (a card the viewer may not see yields null state, so `MatHold` renders nothing); do not add a new visibility rule. Trash viewer and reveal cards get the same listener via the shared `.bc[data-handle]` selector. **Step 4: Run; PASS.**
- [ ] **Step 5: Commit** — "feat(play): press and hold a card to see it on the mat".

### Task 9: Coach off, learning aids, fallback note

**Files:** Modify `app/src/play/game/Game.tsx`, `app/src/play/game/Dialogs.tsx`, `app/e2e/playmat.spec.ts`.

- [ ] **Step 1: Failing e2e:** with the mode on, no Hint, Why, Lethal, Math, Tempo or Combos controls exist (`getByRole('button',{name:/^Hint/})` count 0) and `kind==='main'` flows still work; hint outlines still show (the `.no-hints` class absent); at a viewport too small for the mat but valid for the normal layout (use the width from Task 4's test) the normal layout shows and the ≡ menu contains "Playmat mode needs a bigger window" and the switch stays on.
- [ ] **Step 2–4:** run (FAIL), implement (`coachRoom` already false from Task 5; confirm the L-key speaks nothing odd; the menu reads `L.matFallback`), run (PASS).
- [ ] **Step 5: Commit** — "feat(play): coach off and the too-small note in playmat mode".

### Task 10: Rotation, keyboard and a11y paths

**Files:** Modify `app/e2e/playmat.spec.ts`; fix whatever fails in `Game.tsx`.

- [ ] **Step 1: Failing e2e** (Review Focus 1): start sideways at 1194×834 with the mode on, select a Character (action bar open) and open a prompt; `page.setViewportSize({width:834,height:1194})` (and back): after the 100 ms viewport debounce the board has re-laid out upright, the same card still has the action bar, the prompt is still open, the log length is unchanged. Keyboard: `Tab` reaches the decision list and `#decision` keeps its live region; `I` on a focused card opens the kept dialog; the a11y specs `a11y-focus.spec.ts` and `keyboard.spec.ts` pass with the mode on (run them with the init script seeding `on`).
- [ ] **Step 2: Run; FAIL if anything breaks. Step 3: Fix. Step 4: PASS.**
- [ ] **Step 5: Commit** — "test(play): playmat mode survives rotation and keeps keyboard paths".

### Task 11: Default on for touch iPads, and the old specs

**Files:** Modify `app/src/art/playmatMode.ts` (set `DEVICE_DEFAULT_ON = true`); Modify `app/e2e/tablet-portrait.spec.ts`, `app/e2e/ipad-smoke.spec.ts` and any spec that fails because a touch device now defaults to the mat (they assert the rail).

- [ ] **Step 1:** Flip the constant, then run the full e2e on `720p` (`npx playwright test --project=720p`). Collect the touch-context specs that now fail.
- [ ] **Step 2:** For each, seed `optcg.playmat.v1=off` via `addInitScript` (they test the rail layout, which still exists) and add one new case in `tablet-portrait.spec.ts` asserting the mat default: 834×1112 viewport, screen 834×1194, touch: `window.innerWidth` is 1024, no shown rail, five-column layout.
- [ ] **Step 3: Run the full e2e again; PASS. Run `npm run lint`, `npm run typecheck`, `npm test`.**
- [ ] **Step 4: Commit** — "test(play): touch devices default to playmat mode; rail specs pin it off".

### Task 12: A whole game, then visual baselines

**Files:** Modify `app/e2e/playmat.spec.ts`; Create `app/e2e/visual/playmat.spec.ts` (pattern of `screens.spec.ts`: `prepare`, `settle`, `skipReason` from `./support.ts`; Linux-only, nightly, skip with reason while a baseline is absent); Create baselines `app/e2e/__visual__/` per project via the visual-baseline workflow (dispatch `visual-baseline.yml` on this branch; memory note: CI can be dispatched on a branch).

- [ ] **Step 1: Failing e2e "a whole game on the mat":** a game vs the Rookie AI (`speed=step`, fixed seed) with the mode on, played by `nextDecision`-driven helpers to a result: mulligan Keep, play a card, attack, Counter, a Trigger (use a planted scenario from `planted.ts` if the seed does not give one), End turn through the plate, Rewind through the plate, then concede from the ≡ menu. Assert at every step the `.rail` is not shown and no console errors. Sideways run at 1194×834; a second shorter run upright at 834×1194 with touch.
- [ ] **Step 2–4:** run; fix; PASS. Visual spec screenshots both orientations (sideways 1180×820 and upright 1024×1473 via the `ipad` sizes) of the board at the opening and mid-battle.
- [ ] **Step 5: Commit** specs — "test(play): playmat mode whole-game e2e and visual specs"; commit baselines after the workflow produces them.

### Task 13: Real iPad check

No code unless it finds a bug (then a failing test first, per the task that owns it).

- [ ] **Step 1:** Build and serve (`npm run build` then `npm run preview` on a port you start and stop by id) on a `review14.localhost`-style host reachable from the Simulator (`localhost` in the Simulator reaches this Mac; use a path or query that does not clear the owner's saved sealed event: a fresh Simulator Safari has its own storage, so it is safe).
- [ ] **Step 2:** `attach` the Simulator to an iPad (Air 11-inch and, if installed, 13-inch), open `/optcg-sim/play?...&start=1`, screenshot sideways and upright; check: board fills the screen, `viewport-fit=cover` leaves End turn, Rewind and ≡ clear of the home indicator and corners; hold shows the card and release closes; the ≡ menu and log popover work by touch; rotate mid-game.
- [ ] **Step 3:** Save screenshots in the shared notes folder and under the session scratchpad; show them to the owner in the report. Record real card sizes against the 20% and near-2× aims.

### Task 14: Docs

**Files:** Modify `docs/DECISIONS.md` (newest first), `docs/design/board.md`, `docs/STATUS.md`.

- [ ] **Step 1:** DECISIONS entry (2026-12-22): playmat mode, owner's approach A; the overrides of PD-1 (log one tap away, rail absent in the mode, PD-1 stands for the normal layout) and §3.12 (hold-to-view, release closes, replaces pinning in the mode); the coach off; games only; rejected B and C; the measured card sizes.
- [ ] **Step 2:** `board.md`: add a short "Playmat mode" section (layout, plate, menu, hold, sheet) and amend PD-1 and §3.12 with "Overridden in playmat mode, see DECISIONS 2026-12-22".
- [ ] **Step 3:** STATUS.md: the milestone line and a short section (what shipped, the numbers, what is verified, what is open).
- [ ] **Step 4: Commit** by path — "docs: playmat mode decisions, board.md and status".

## Self-Review notes

- Spec coverage: layout (2–4), safe areas (5), plate (5), prompts/sheet/toasts/result (7), hold (8), menu/log/switch (6), coach off and fallback (9), rotation and keyboard (10), default (1, 11), docs overrides (14), tests: layout sizes (2–3), whole-game e2e and visuals (12), Simulator (13).
- Interfaces named once: `computeMat`, `MatRects`, `Safe`, `computeLayout(W,H,opts)`, `usePlaymatMode`, `placeFor`, `DockBody`, `MatHold`, `MatPlate`.
- Known risk: the sideways left column may not fit at the size the mockups show at 1180×820; Task 2 records the real gain and ships the smaller one rather than dropping zones, as the spec allows.
- Known risk: friend play's mount point belongs to another session; Task 5 passes `playmat` only where a route is not network code.
