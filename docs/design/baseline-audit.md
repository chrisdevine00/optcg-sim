# Baseline design critique: Home and the board

**Date:** 2026-12-09 · **Release reviewed:** 1.1.0 on `main` (c1d5f18c), local dev server · **Tool:** Impeccable 4.13.1 (`critique`), engine 0.1.35

Nothing was fixed. This is the "before" that the design revisions of 2026-12-09 are measured against.

## How it was run

- Two independent assessments, as the skill requires, neither seeing the other's output:
  - **A, design review:** a reviewer read `PRODUCT.md` and the sources, opened the app in a browser at 1440×900 (with a look at 1280×720), and played four of its own turns against the AI.
  - **B, detector:** `impeccable detect --json` on the sources and on the rendered pages.
- **Limits:**
  - The browser profile was fresh. Home was reviewed in its first-run state and again after choosing "I know the rules". The owner's own saved state (records, his decks) was not used.
  - The detector could not render the in-game board: no URL reaches a game in progress. The board has a source scan and a render of the setup page only. Contrast, overflow and text-size rules were therefore not run on a live board.
  - Not exercised: Block, Event cards, the Stage "Activate", the trash viewer, drag, hotseat, Hands-on table, reduced motion and Effects "Calm", a screen reader.
  - No snapshot was saved to `.impeccable/critique/`; this file is the record.

## Scores

| Target | Nielsen heuristics | Lowest scores |
| --- | --- | --- |
| Home | 25 of 36 (nine scored; error recovery does not apply) | Aesthetic and minimalist design 2; Recognition rather than recall 2 |
| The board | 33 of 40 | Aesthetic and minimalist design 2 |

The heuristics measure usability, not the brand commitments in `PRODUCT.md`. The board scores well on status, control, error prevention and shortcuts, and still fails "his eyes stay on the board".

**Design specificity.** Home is generic: a headline, a lede, a button row, a card and six identical tiles; another product could ship it unchanged. The board's zone layout, attack line, staged counter and spread hand are grounded in the game; the rail, the floating preview and the "+1" DON!! tag are software furniture.

## Home

**Measured:** 278 words visible in the first-run state (230 in the main area), 239 after (191 in main). 25 interactive controls first-run, 23 after. Nine navigation items. No card or Leader image anywhere on the page; the only art is a decorative fan of card backs.

| # | Severity | Finding | Where |
| --- | --- | --- | --- |
| H1 | P1 | No art and no Leader. The main deck card is text only ("Franky · Standard"); the one illustration is a card-back fan that is not the player's deck. | `app/src/decks/MainDeckCard.tsx`, `app/src/routes/Home.tsx` (`.home-art`) |
| H2 | P1 | Too many words. A lede paragraph, six tiles with a sentence each, and a provenance line ("2185 cards verified by hand") stand between the player and a game. | `app/src/routes/Home.tsx` (`WHERE` tiles) |
| H3 | P2 | The page is a 570 px column in a wide window. About half the width at 1440 is empty, with the ornament floating in it. | `app/src/styles/app.css` (`.home`, `.home-art`) |
| H4 | P2 | First run shows two competing starts: "I know the rules: start a game" and "Play a game" are both primary and go to different places (`/play?opp=pirate` and `/play`). | `app/src/routes/Home.tsx` (`.welcome`, `.home-actions`) |
| H5 | P2 | The six tiles look identical, so Play and Train weigh the same as "Check a rule". The tiles also repeat the navigation. | `app/src/routes/Home.tsx` (`.home-tiles`) |
| H6 | P3 | Three "train" verbs in one view: "Train this deck", "Train for a tournament", "Practise one skill" (also a British spelling). | `app/src/routes/Home.tsx` |

**Working, keep:** the main deck card's idea (one deck, one record line, a one-click next game); the first-run question with two labeled paths and an escape; the header's current-page state.

**Detector, rendered Home (same at 1440×900 and 1280×720): 3 findings.**

| Rule | Severity | Detail | Judgment |
| --- | --- | --- | --- |
| `line-length` | warning | `p.lede`, about 90 characters a line | Real; goes away with H2 |
| `tight-leading` | warning | sub-label inside the primary button, line-height 1.25 | Arguable: a one-line label |
| `bounce-easing` | advisory | `--ease-pop` in `app/src/styles/fx.css:12` | Deliberate; plays only with Effects on Full |

Source scan of Home's five components: 0 findings.

## The board

**Measured (player's main phase, turn 7, 1440×900):** 88 interactive controls on screen: 34 on the board and 54 in the rail. 41 of the rail's are per-line "Why?" and "Rewind" buttons in the event log, a number that grows with every action. Actionable at that moment: 4 attackers, 8 playable cards, the DON!! pile and End turn.

| # | Severity | Finding | Where |
| --- | --- | --- | --- |
| B1 | P1 | The card preview floats over the right rail and hides what the rail is asking, during Counter, Trigger and card-choice prompts. Its text is clipped mid-sentence. It stays after the pointer leaves, and twice showed a different card from the one selected. Flipped left, it covers the opponent's DON!! and cost area. | `app/src/play/game/Dock.tsx`, `app/src/play/game/Game.tsx` (dock placement), `placeDock` in `app/src/play/board/layout.ts` |
| B2 | P1 | One action, three places to click: the chip on the card, the preview's "You can" buttons and the rail's decision list. The chip also moves when the hand re-fans after a card is selected; clicks at its old position did nothing. | `.actionbar`, `app/src/play/rail/Decision.tsx` |
| B3 | P1 | Decisions shown with art continue as text in the rail: "Order the cards" lists names only; the Counter step lists seven card names while the real cards sit at the bottom edge; giving DON!! is a text list. | `app/src/play/rail/Decision.tsx` |
| B4 | P2 | Hint outlines do not discriminate: every legal card gets the same blue ring, so 4 attackers and 8 playable cards look alike. The coach's hint marked nothing on the board. | `app/src/play/board/BoardCard.tsx`, the coach tab bar |
| B5 | P2 | DON!! has presence in the wrong place: the black-and-white DON!! front repeated across both cost rows is the loudest thing on the board, while DON!! given to a card is a "+1" tag. | `app/src/play/board/Board.tsx` (cost row) |
| B6 | P2 | Enter does not do what the label says in two prompts: in a card choice it toggled the focused card instead of pressing "Done Enter"; on a Trigger prompt focus sat on an unavailable button and Enter did nothing. The P key was also swallowed once while focus was on a rail heading. | `app/src/play/game/Dialogs.tsx`, `app/src/play/rail/Decision.tsx` |

**Lower priority (P3), reported and not verified a second time:** the opponent's hand, DON!! deck and cost row are clipped at the top edge; the turn bar is partly covered by the Attack chip when the target is on the midline; 13 text elements under 11 px at 1280×720; the setup page before the board carries about 600 words and 22 controls.

**Working, keep:** the red attack line and battle track; counters staged on the defender with its power changing on the card; "Attack fails" with reasons before commit; turn ownership shown by the rail chip, the midline bar and a banner; the spread hand; Rewind and Cancel everywhere; shortcuts printed on buttons.

**Detector.** Board sources (TypeScript): 0 findings. Board styles: 1 advisory (`bounce-easing`, the same token as above). Rendered `/play`, which is the setup page: 4 findings.

| Rule | Severity | Detail | Judgment |
| --- | --- | --- | --- |
| `line-length` | warning | a setup list item, about 88 characters a line | Real; setup copy |
| `dark-glow` | warning | zero-offset glow in `#6cc4ff` | Likely the legal-move glow token, a state indicator; not traced to one rule |
| `straggler` | advisory | one word alone on a last line in the deck picker | Minor |
| `bounce-easing` | advisory | `--ease-pop` | Deliberate |

## Facts for the design direction

- **Type:** Fraunces (display) and Inter (interface and numerals), self-hosted, declared once in `app/src/styles/tokens.css`. `docs/design/tokens.css` is an older snapshot and differs.
- **Color outside the tokens:** 59 distinct hard-coded color values across the Home and board sources (all in stylesheets, none in components): 38 in the board's three stylesheets, 25 in the shared ones Home uses. The token file itself holds 75.
- **Motion settings:** Effects "Calm" removes the `fx` class, which switches off foil, bursts, banners and the drag's lean and overshoot. It does not change the duration tokens: moves and pacing still animate under Calm. Reduced motion zeroes the move durations and keeps the dwell times.

## How the findings map to the plan of 2026-12-09

| Finding | Slice |
| --- | --- |
| H1 no art, no Leader | 8 Home (direction from 7) |
| H2 words; detector `line-length` | 9 Cut the words |
| H3 column in a wide window | 7 direction, 8 Home |
| H5 identical tiles | 8 Home |
| H6 British spelling | 1 Bug sweep |
| B1 preview covers the rail and the board | 2 Card details |
| B2 three places for one action | 3 Actions on the board |
| B3 decisions continued as text | 3 Actions on the board |
| B4 hint outlines | 4 Whose turn, which phase; 13 Effects |
| B5 DON!! | 5 DON!! handling |
| Setup page word count | 9 and 10 |

### Findings the plan does not cover

Flagged only; nothing has been done about them.

1. **H4, first-run Home.** The plan's Home slice describes the returning state. Two primary "start" buttons going to different places is a first-run problem.
2. **B6, Enter and P in prompts.** A keyboard defect in the card-choice and Trigger prompts. It could join the bug sweep.
3. **B1, the preview showing the wrong card and staying after the pointer leaves.** Slice 2 moves the preview; it does not say the preview must follow the selection.
4. **B2, the action chip moving after selection.** Slice 3 puts actions on the card; it does not say they hold still.
5. **B4, "legal" versus "recommended".** The plan gives hints more presence and phase colors. It does not separate the many legal cards from the one the coach recommends, and the coach's hint marks nothing on the board.
6. **The event log's controls.** D2 keeps the log in the rail. Its per-line "Why?" and "Rewind" buttons were 41 of the 88 controls on screen.
7. **Hard-coded colors.** 59 values outside the tokens will resist a new palette (slices 7 to 12) unless they are moved into tokens first.
8. **Calm and timing.** Slice 13 says Calm must remove the new effects. Today Calm leaves move durations alone; whether a tilt-and-lift counts as an effect or a move needs saying.
9. **A question for D2.** The plan moves card details into the rail. The reviewer, independently, recommended showing them beside the card instead, since the rail is where the eyes should not have to go. Worth weighing when D2 is decided.
10. **The P3 items above** (clipped opponent row, covered turn bar, small text at 1280×720), once verified.

### The owner's decisions on these, 2026-12-10

All ten were put to the owner. Each defect is verified before it is fixed.

| # | Finding | Decision | Lands in |
| --- | --- | --- | --- |
| 1 | First-run Home | Slice 8 covers both states; first run shows only the question until it is answered | Slice 8 |
| 2 | Enter and P in prompts | Fix | Slice 1 |
| 3 | Preview shows the wrong card, or stays | Added to the "done when": the preview always follows the selection | Slice 2 |
| 4 | Action chip moves | Added to the "done when": on-card actions hold still once shown | Slice 3 |
| 5 | Legal versus recommended | Legal cards get a quiet outline; the card the coach recommends gets the spotlight, only when a hint is asked for (visual finish in slice 13) | Slice 4 |
| 6 | Event log controls | Lines are plain text; "Why?" and "Rewind" show only on the hovered, focused or selected line | Slice 3 |
| 7 | Hard-coded colors | A slice of its own just before slice 7: every color becomes a token, with no visible change, checked by the visual baselines staying identical | New slice 6b |
| 8 | Calm and the pick-up | Calm keeps a flat lift and drops the tilt; reduced motion drops both | Slice 13 |
| 9 | Card details beside the card | Offered as a second option under D2 in the Step 2 batch, with its cost | D2 |
| 10 | Three small layout items | Verify; fix the real ones | Slice 1 |
