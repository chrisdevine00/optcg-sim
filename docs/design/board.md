# Board

**As of:** 2026-11-28 (M11 revision 4: the playmat arrangement; clean full cards with tags beside them; the hand peeks at every size; the card detail view; drag and drop. All four on the owner's approval of the comps and the interaction prototype, DECISIONS 2026-11-28). Revision 2 (2026-10-28, review-1 fixes) is in git history.
**Inputs:** `PROMPT.md` (Phase 4 "Board layout", Accessibility, Performance), `principles.md`, `docs/research/rules-digest.md` §D, §E, §I, `docs/ARCHITECTURE.md` §2.3, §2.7, §4.1, §5, `docs/plan-review-1.md` UX-5, UX-7, UX-9, UX-10, `docs/research/competitive-teardown.md`.
**Companion files:**
- `visual-system.md` and `tokens.css`: colours, type, motion.
- `card-face-study.md`: what the card face shows under the SAMPLE watermark.
- `flows.md`: step-by-step interaction scripts.
- `learning-ui.md`: coach content.
- `accessibility.md`: the key map and screen-reader detail.

This file owns geometry, zone behaviour, the input model and pacing. Where it touches those other files, it gives the dock and the dimensions; they own the content.

**Method.** Every rectangle below comes from a calculator script (`.cache/design/layout.mjs`, not committed). It derives card size from the vertical budget, checks the horizontal fit of the widest row, and writes the tables in this file. M3 should port it into `app/src/board/layout.ts` so the app and this document cannot drift apart.

**Unobserved.** No layout here copies a competitor. Where a choice is compared with SeaKing or DuelVoyager, their behaviour is **unobserved** (teardown §1, §2). The comparisons with MTG Arena and Hearthstone are general genre conventions, not teardown findings.

---

## 1. Structure

The screen has two columns, and neither ever reflows during a game:
- **The board** (left). It holds both players' fields, the midline band and your hand.
- **The rail** (right). From top to bottom it holds the rail header, the rail notice (the disclaimer, §3.1), the event log, the coach and the decision panel. The rail has three states (§3.9, §3.13): normal, **decision tall** (an owed defensive or battle decision takes the log's space) and **coach tall** (a long explanation the player asked for).

```
1280×720 (playmat arrangement, M11)                         board 960 │ rail 320
┌───────┬───────────────────────────────────────────────────┬───────┬──────────────────────┐
│DON!!  │ Opp · Kaido          [▯▯▯▯▯ backs]       5 cards  │ Trash │ [Your turn] ≡ Rules ⚙│ rail header
│deck 2 ├───────────────────────────────────────────────────┤ (70%) │ Unofficial fan tool… ⓘ│ rail notice
│ (70%) │ 1 active ◆  ⟳ 6 rested ◆◆◆◆◆◆   +1 given  COST AREA│       │ Event log            │
├───────┤                 ┌Leader┐┌Stage─┐                  ├───────┤  T6 Opp · Ulti…      │
│ Life  │                 │ OPP  ││      │                  │ Deck  │  T7 You · Stussy…    │
│ ▭     │ CHARACTER AREA ─┴──────┴┴──────┴──────────────    │  31   │  …                   │
│ ▭     │      [C1]   [C2]   [C3]   [C4]   [C5]             └───────┤                      │
│ ▭ 3   │                                                           │                      │
│ Turn 7 · Your turn · Refresh › Draw › DON!! › [Main] › End  ⧉ 2 waiting                  │
│ Life  │ CHARACTER AREA                                    ┌───────┤──────────────────────┤
│ ▭     │      [C1]   [C2]   [C3]   [C4]   [C5]             │ Deck  │ Coach ▸ Hint · Why   │
│ ▭     │                 ┌Leader┐┌Stage─┐                  │  30   ├──────────────────────┤
│ ▭ 4   │                 │ YOU  ││      │                  │       │ Decision panel       │
├───────┤ 2 active ◆◆  ⟳ 3 rested ◆◆◆   +2 given  COST AREA ├───────┤ (battle panel here)  │
│DON!!  │   [h1] [h2] [h3] [h4] [h5] [h6] [h7]  your hand   │ Trash │                      │
│deck 3 │   (peeks at 60%; a hovered or focused card rises) │   6   │ [Rewind] [End turn ▸]│
└───────┴───────────────────────────────────────────────────┴───────┴──────────────────────┘
```

**The playmat arrangement** (M11, owner's decision 2026-11-28). Each half of the board follows the official playsheet's zones (checked against the Play Guide's diagram, §3.15), drawn in our own style:
- the **Character area** is the row nearest the midline;
- behind it, the **Leader** on the axis with the **Stage** beside it to the right, and the **Deck** at the right edge;
- **Life** is a column at the left edge, beside the Character and Leader rows, a stack of face-down cards;
- along the player's own edge: the **DON!! deck** at the left (under Life), the **cost area** across the middle, and the **Trash** at the right (under the Deck).

The cost row is short (one row of DON!! tokens), so your DON!! deck and Trash, full card size, reach down beside your hand. The opponent has no hand band (their hand is a strip of backs), so their DON!! deck and Trash are drawn at about 70% in the same columns. Zone outlines and small-caps labels ("Character area", "Cost area") use our own mat tokens (`--color-mat-zone`, `--color-mat-line`, `--color-text-subtle`); no Bandai artwork, logo, lettering or numbered callouts are copied. The side columns carry no edge label, because their count plates already name them ("4 Life", "30 Deck", "6 Trash", "DON!! deck 3").

**Reading order.** Read from top to bottom: the opponent strip (identity and hand), opponent cost row, opponent Leader row, opponent Characters, midline, your Characters, your Leader row, your cost row, your hand. The Life column is read with its row (opponent's after their Leader row, yours before your Leader row). Then the rail: log, coach, decision. Character rows face each other across the midline, because Characters are what attack and get attacked.

**Tab order departs from the rail's visual order on purpose** (C3). The board zones are one tab stop each, in the reading order above. After your hand, Tab goes to the **decision panel**, then the coach, then the log, then the rail header with its notice. The decision panel is what you act on next, and it sits next to the hand, so it comes first; WCAG 2.4.3 needs a meaningful order, not the visual one. A "Skip to decision" link (key `P`) is the first stop on the page. `accessibility.md` §3.1 owns the table.

**The opponent is mirrored vertically, not rotated.** The opponent's rows are reflected across the midline: their cost row is at the top, then their Leader row, and their Characters face yours. Their zones stay in the **same columns** as yours: Life above Life, DON!! deck above DON!! deck, Deck and Trash above Deck and Trash. A real table rotates the opponent 180°, which puts their Life on your right. We do not copy that, because comparing like with like in one vertical glance is what makes principle 1 work. Opponent cards are drawn upright, never upside down. (PD-2, confirmed by the owner 2026-11-28: "opponent mirrored as today".)

**Both Leaders sit on one vertical axis.** The axis runs through both Leader slots, the centre Character slots, the turn indicator and the centre of the hand. At the desktop targets the axis is the board's centre. On tablets it shifts right by the minimum needed to fit the Leader row (§6).

---

## 2. Cards

### 2.1 Aspect ratio and sizes

- **Aspect ratio:** 63:88 (width:height), the physical card (63 × 88 mm). In CSS, `--card-h = --card-w × 88 / 63`.
- **Corner radius:** 4.5% of width (`--card-radius`), close to the printed card.

| Target | Board and hand card | Slot (Character, Leader, Stage) | Preview dock card art |
|---|---|---|---|
| 1280×720 | **76 × 106** (hand peeks at 30%; revision of 2026-12-02) | 106 × 106 | 200 × 279 (preview) |
| 1920×1080 | **112 × 156** (hand peeks at 30%; revision of 2026-12-02) | 156 × 156 | 240 × 335 (preview) |
| Tablet 1180×740 | 86 × 120 | 120 × 120 | 152 × 212 |
| Tablet 1024×690 | 80 × 112 | 112 × 112 | 144 × 201 |
| Short desktop 1280×600 | 77 × 108 | 108 × 108 | 140 × 196 |
| **Minimum legible** | **76 × 106** | 106 × 106 | n/a |

80 × 112 is 0.2% off the true ratio (revision 2's 84 × 117 was 0.3% off). The art is drawn with `object-fit: cover`, so the error is a sub-pixel crop.

**Slots are square: they are as wide as a card is tall.** A rested card is turned 90° in place, so it needs the card's height as width. Making every rotatable slot square (Characters, Leader, Stage) means resting or untapping never moves a neighbour. The cost is about 33 px of horizontal space per slot at 1280. We have that space, because height binds before width at every target.

**Card size comes from height.** In the playmat arrangement the vertical budget at each target is:

`viewport height = strip + 7 gaps + hand gap + midline + bottom margin + 4 card heights + 2 cost rows + hand`

A cost row is 0.4 card heights (one row of DON!! tokens, which are 0.29 card widths). The hand peeks at 0.6 card heights at every size (the owner's choice, 2026-11-28: it peeks from the bottom edge and a card slides up whole on hover or focus). So the budget is 5.4 card heights plus the fixed bands: 115 px at 1280×720, 180 px at 1920×1080. The calculator then checks the horizontal fit: the five Character slots, each with a **tag gutter** to its right (§2.6: 30 px at 1280, 44 at 1920; 16 or 0 where width is short), must fit between the side columns, and the card shrinks until they do. Revision 2's single Leader row needed 5 card heights; at 1280 the playmat's cards are 5% smaller (80 against 84 wide), and at 1920 6% (119 against 126).

**Short windows keep revision 2's rows** (§6.3). Where the playmat arrangement would put cards under 76 px wide (about 690 px of viewport height at 1280 wide, for example a 1366×768 laptop with browser chrome), the board uses revision 2's arrangement instead: DON!! deck, cost area, Life, Leader, Stage, Deck and Trash in one Leader row. That is a mode change, not a shrink (§6.1, PD-6).

**Revision 3 note.** Pixel examples in §2.2 to §2.5 were measured on revision 2's 84 × 117 card; the 80 × 112 card at 1280 scales them by 0.95. Every position is a fraction of the card, so the plates, chips and rings sit in the same places on the full card face (M11 default), the art window and text first (`card-face-study.md` §6). "Art window" in the chip-slot rules below names a band of the card (y 19% to 39%), whichever face is drawn.

### 2.2 Minimum legible card size: 76 × 106

At board size the printed text on any scan is unreadable: a 117 px card prints its effect text at about 4 px. So "legible" does not mean the printed card. It means that our own overlays and the art stay readable. The minimum is set by three constraints, and the tightest one wins.

1. **The badge row must fit "10000" next to the cost.** Live power reaches five digits in ordinary play: a 5000 Leader with five DON!! given, or a buffed Character. The power plate uses 13 px bold tabular figures, five digits wide plus 3 px padding, about 46 px. The cost disc is 18 px, and there are three 2 px insets. That is about 72 px in total, so **76 px is the narrowest card where the two plates sit side by side without overlapping.** This was verified in a rendered mock-up: at 76 px with the tightened tokens, about 2 px stay clear. With the first, larger token values, the 76 px card overlapped the cost disc. Below 76 px the plates collide, or the power falls under the 13 px floor.
2. **Numerals stay at or above 13 px bold, and text at or above 12 px.** 13 px bold Inter has a cap height of about 9.5 px, the size of desktop menu text at arm's length. That is the smallest size at which "8000" and "6000" are told apart at a glance with open digits (`ss01`, `visual-system.md`).
3. **About half of the art must stay uncovered.** At 76 px the cost, power, DON!! and keyword plates cover about 40% of the art window in the recommended face (`card-face-study.md`). Smaller than that, and the plates become the card.

Touch target size never binds: 76 × 106 is well above the 44 px comfort target. Below 76 px the layout does not shrink further. It changes mode (§6), and below the minimum supported viewport the board does not render (§6.4).

### 2.3 Where the badges sit

**Revision 4.** With "Card faces: Full card" (the default) nothing in this section is drawn on a card: §2.6 replaces it. The plates and chips below apply to the "Art window" and "Text first" settings, and to any card whose image did not load (its printed values are not there to read).

Badges are opaque plates (`--color-plate`) with theme-invariant colours, so contrast never depends on the art underneath. They scale with card width through the `--badge-*` tokens. They **stay upright when the card is rested** and re-anchor to the corners of the rotated card's bounding box, so a rested card's power reads exactly like an active one.

Board card (Leader, Character, Stage):

```
┌───────────────────────┐
│(3)          [ 7000 ▲] │  TL: cost disc. TR: live power plate. Both cover the printed values.
│                       │
│        art            │
│                       │
│[◆2]               [⛨] │  BL: given DON!! count. BR: keyword icons (up to 2, then "+1").
│ name (footer, per face study)
└───────────────────────┘
   └ DON!! token edges peek 3 px under the bottom edge, one per given DON!!, at most 3
```

| Position | Badge | Shows | Rules |
|---|---|---|---|
| Top-left | **Cost** disc | Live cost (Characters, Stage, Events in hand). The Leader has none. | A modified cost shows the live value in buff or debuff colour with an ▲ or ▼ glyph. The base value is in the preview. A cost below 0 shows as 0, the floor outside calculations (digest item 18). |
| Top-right | **Power** plate | Live power from `derive` (ARCH §2.5) | Up from base: `--color-plate-buff` plus ▲. Down: `--color-plate-debuff` plus ▼. Negative power shows with a minus sign (digest item 17). During a battle, the attacker's and defender's power plates grow 1.25× to tie them to the battle panel. |
| Bottom-left | **DON!!** badge | ◆ glyph plus the number given | On your turn the badge is solid. On the opponent's turn your given DON!! stay attached but add no power (digest item 82), so the badge turns to outline style and its accessible name says "2 DON!! given, no power on opponent's turn". |
| Bottom-right | **Keywords** | At roomy density, a short word: "Blocker", "Rush", "Rush: C", "Double", "Banish", "Unblockable", "Trigger" (first keyword, then "+N"). At compact density, a glyph: ⛨, », »C, ×2, ⊘, ⤳, T (at most 2, then "+N"). | Every glyph has its keyword as its accessible name and tooltip, and a legend in the shortcut sheet and the Rules page (UX-R16). The usability plan tests glyph recognition. |
| Left edge, 36% down (hand only) | **Counter** plate | "+1000" or "+2000" | Only in the hand and in the Counter step, where it matters (digest item 93). It sits where the counter is printed, so it covers it. |
| Below the card, centred (rested only) | **State** chip | ⟳ icon plus the word "Rested" | It sits in the free band a rotated card leaves inside its square slot. That band is 16.5 px at 1280, enough for an 18 px chip that may overhang 2 px. |
| Art window, middle band (upright cards) | **Status** chip | "New" (played this turn, can't attack); "Can't attack"; "Effect not automated"; "✓ Selected"; "+2000 ✓" (a staged Counter); "⚡ resolving" | See **chip slots** below. |

**Chip slots** (UX-R14, R15). A card has exactly two chip slots, and chips never sit on a plate, on another chip, or outside the card's own slot:
- **Middle slot** (upright cards): the band of the art window between the top plates (cost, power) and the bottom badges (DON!!, keywords). At 1280 that band is 24 px tall (y 22–46 on a 117 px card), and the chip centres in it at y = 29% of the card height. A chip may overhang the card's sides into the slot's free margin (16.5 px each side at 1280), never further.
- **Below slot** (rested cards): the band below the rotated card, shared with the "⟳ Rested" chip, which merges: "⟳ Rested · attacked".
- **One chip per slot.** When two states apply, they merge into one chip with a middle dot ("⟳ Rested · Can't attack"). "New" already means "can't attack this turn", so a new card shows only "New".
- **Stacking.** Chips and the battle power plates draw above the attack arrow (`--z-plate`, above `--z-arrow`), and arrows end at the ⌖ in the lower half of the target, so the arrow never crosses the number a decision depends on (UX-R13).
- **In the hand** the staged Counter tag "+2000 ✓" also uses the middle slot, so it never covers your Life count (accessibility §4.2: "Life count never covered").

Hand cards use the same positions, plus the Counter plate. Events show cost (TL) and a timing chip ("[Counter]", "[Main]") where power would sit. A card with [Trigger] shows a Trigger icon among its keywords.

### 2.4 Active vs rested

Rested is shown by **three cues, none of them colour**:
1. **Rotation:** the card turns 90° clockwise inside its square slot.
2. **An icon and a word:** the "⟳ Rested" chip (icon only at compact density on DON!! tokens, §3.4).
3. **A small brightness drop on the art** (−12%). The plates are not dimmed. This cue is tertiary and never relied on.

Active cards carry no state chip, because active is the default. The screen reader name always states the state: "Roronoa Zoro, Character, rested, 7000 power, 2 DON!! given".

Motion: the rotation takes `--dur-base` (200 ms) with `--ease-standard`. Under reduced motion it is instant, with a 120 ms fade on the state chip.

### 2.5 Card states (visual)

**Revision (2026-12-10, design revisions slice 4).** The legal ring is quiet: 2 px in `--color-hint` (the accent until the phase colors of D6 are chosen), no glow and no pulse, with its glyph. The card a prompt asks about carries the ring alone. The coach's pick, shown only after a hint is asked, is the one loud mark: a 3 px `--color-warning` ring with a wide glow and a "Coach’s pick" chip. "Hint outlines: Off" in Settings removes the legal ring and glyph. The midline shows a filled turn plate, the phase, and on its right what the game waits on (DECISIONS 2026-12-10).

| State | Treatment (never colour alone) |
|---|---|
| Legal (has an action in this decision) | 3 px `--color-accent` ring at 3 px offset plus a soft glow, **and** a corner glyph naming the action: ▶ play, ⚔ can attack, ◆ can receive DON!!, ⌖ can be targeted, ⚡ ability ready |
| Selected (source of the current move) | Raised 6 px with `--elev-2`, a solid ring, and a ✓ "Selected" chip; the decision panel names it |
| Target candidate (in targeting mode) | Legal ring plus a ⌖ crosshair glyph. Non-candidates get `--color-dim` (50%) only while the mode lasts. |
| Chosen (in a multi-pick) | Ring plus a numbered chip (1, 2, …) in pick order; the decision panel shows "2 of 3 chosen" |
| Staged Counter (hand) | Raised 16 px, a ✓ glyph, and a "+2000 ✓" tag in the middle chip slot |
| Attacking / attacked | Attack arrow (§3.10); an "Attacking" chip on the source; ⌖ on the target |
| Opponent's acting card (AI turn) | 3 px `--color-opponent` ring plus a "playing", "attacking" or "activating" word chip during the highlight and dwell |
| Your resolving or triggered card | 3 px `--color-accent` ring plus a "⚡ resolving" or "⚡ triggered" chip. Orange stays the opponent's colour only (UX-R18). |
| Hover | Raised 2 px; preview after 250 ms (§3.12) |
| Focus | Two-tone focus ring: 2 px `--color-focus` outside a 2 px `--color-focus-gap`, at 4 px offset, outside any legal ring. Never covered (§3.12). |
| Changed since you last looked (after "Skip") | A "New", "+2000" or "K.O.'d" ghost chip for 2 s or until the next input |

Focus and legal combine: the legal ring sits inside and the focus ring outside it, and the two read as different things. That was checked in the mock-up (`card-face-study.md`). The stacked values are in `visual-system.md` §4 (C7).

**Hand at compact density** (UX-R48). With an 8 px gap, two 3 px rings at 3 px offset touch and the lit set reads as one band. In the hand at compact density the legal ring is 2 px at 1 px offset with a smaller glow, which leaves 2 px of mat between neighbours. Board cards keep the 3 px ring.

---

### 2.6 Clean cards: tags beside the card (revision 4)

The owner's rule (2026-11-28): **the entire card is always visible. No text is laid over a card; anything a card needs to say is beside it, in the hover preview, or in the detail view.** With "Card faces: Full card":

- **The card is the scan, whole.** No plate, chip, glyph or DON!! token edge is drawn on it, on the board, in the hand, in Life (face up) or on the Trash's top card. A rested card is not dimmed; rotation says it.
- **Tags** carry only what the print cannot say. Each is a small opaque plate (16 px high at 1280, 20 at 1920; 12 px and 13 px bold tabular) outside the card's edge:

| Tag | Shown when | Looks like |
|---|---|---|
| Action | the card has a legal action in this decision | the §2.5 glyph in an accent disc (▶ ⚔ ◆ ⌖ ⚡ ✓) |
| Power | live power differs from the printed power (DON!!, effects, a staged Counter) | `7000▲` in the buff colour, `3000▼` in the debuff colour |
| Cost | live cost differs from the printed cost | `cost 2▼` |
| DON!! | DON!! are given to the card | `◆2`; outlined on the opponent's turn, when they add no power |
| Keyword | an effect gave a keyword the print does not show | the keyword's short word ("Blocker", "Rush") |
| State | rested; played this turn; attacking; selected; chosen; "Effect not automated" | `⟳ Rested`, `New`, `✓ Selected`, … |

- **Where they sit.** At the right of an upright board card, stacked from its top edge, in the slot's own margin and the tag gutter; in a row below a rested card (the band its rotation leaves in the square slot); in a row above a hand card. They never sit on another card at rest; a label may cross a neighbour's edge only for the moment of a drag (§4.3).
- **Unchanged values are read from the card.** At board size the printed numbers are small (the printed power is about 8 px tall at 1280). That is the price of the rule, and the owner accepted it: the hover preview shows the scan larger with the live values beside it, and a click opens the detail view at reading size (§3.12).
- **States that are not text stay on the card's edge:** the legal ring and glow, the selected lift, the focus ring, the battle ring, and the dim veil on cards that are not candidates. None covers the art with a mark.
- **Accessible names are unchanged.** Every tag is `aria-hidden`; the card's name carries the same facts in words, as before.
- **Fallback.** A card whose image fails draws the text face with its plates (§2.3), so its numbers are never missing.

## 3. Zones

### 3.1 Exact rectangles at 1280×720

All values are CSS px from the viewport's top-left. "Opp" means opponent. The axis is x = 480. Board rows are the playmat arrangement (M11). The calculator is `computeLayout` in `app/src/play/board/layout.ts` (`computePlaymat`), ported from `WF.playmat()` in `docs/design/wireframes/wf.js`; `app/test/layout.test.ts` asserts these tables.

| Zone | x | y | w | h | Notes |
|---|---:|---:|---:|---:|---|
| Opp DON!! deck | 32 | 0 | 57 | 79 | At 71% (a 57 × 79 pile) beside the strip; back plus "DON!! deck N" plate |
| Opponent identity | 110 | 0 | 244 | 28 | "Opp · Kaido · Pirate AI", status word ("Thinking") |
| Opponent hand (backs) | 360 | 0 | 420 | 28 | Backs peek from the top edge; "N cards" at the right; known cards face up with a "Known" tag (ARCH §2.7) |
| Opp Trash | 872 | 0 | 57 | 79 | At 71%; top card face up, the count beside it; opens the trash viewer |
| Opp cost area | 110 | 34 | 740 | 45 | One row: active count and upright tokens, rested count and turned tokens, "+N given" at the right (§3.4) |
| Opp Life | 16 | 85 | 88 | 230 | Column beside their Leader and Character rows; top of the pile nearest the midline (§3.3) |
| Opp Leader slot | 424 | 85 | 112 | 112 | On the axis |
| Opp Stage slot | 572 | 85 | 112 | 112 | One pitch (148) right of the Leader |
| Opp Deck | 860 | 85 | 80 | 112 | Back plus count |
| Opp Character slots 1–5 | 128, 276, 424, 572, 720 | 203 | 112 | 112 | Pitch 148 = slot 112 + gap 6 + tag gutter 30; slot 3 on the axis; one "Character area" outline round all five (125, 199, 740 × 120) |
| Midline band | 16 | 321 | 928 | 36 | Left: opponent activity. Centre: turn and phase (520 wide, x 220–740). Right: pending-effects chip. |
| My Character slots 1–5 | 128, 276, 424, 572, 720 | 363 | 112 | 112 | Outline 125, 359, 740 × 120 |
| My Life | 16 | 363 | 88 | 230 | Column beside your Character and Leader rows |
| My Leader slot | 424 | 481 | 112 | 112 | |
| My Stage slot | 572 | 481 | 112 | 112 | |
| My Deck | 860 | 481 | 80 | 112 | |
| My cost area | 110 | 599 | 740 | 45 | |
| My DON!! deck | 20 | 599 | 80 | 112 | Full size, reaching down beside the hand |
| My Trash | 860 | 599 | 80 | 112 | Full size, reaching down beside the hand; the count sits at its left |
| My hand | 110 | 650 | 740 | 67 | Cards 80 × 112 peeking at 60% (67 px); a hovered or focused card slides up 42% to show whole; 8 px gap, centred on the axis; 8 cards before overlap |
| Rail header | 960 | 0 | 320 | 44 | Turn chip ("Your turn" / "Opponent's turn"), game menu (Concede, Rematch, Settings, Keyboard shortcuts), Rules reference, Settings, Fullscreen |
| **Rail notice** | 960 | 44 | 320 | 32 | "Unofficial fan tool. Not affiliated with or endorsed by Bandai, Shueisha or Toei Animation." in 12 px on two lines, plus a 24 × 24 ⓘ whose tooltip and accessible name carry the full disclaimer, including "One Piece and all card names, text and art belong to their respective owners." The notice's own accessible name is the full text too. The board's footer equivalent (C15). |
| Event log (coach collapsed) | 960 | 76 | 320 | 348 | 32 px header plus 13 rows of 24 px |
| Coach (collapsed) | 960 | 424 | 320 | 48 | Strip of coach buttons (Hint, Why, Lethal, Math, Tempo): one word each, the live state as a badge (`learning-ui.md` §2.1) |
| Decision panel | 960 | 472 | 320 | 248 | 36 header, 148 body, 64 footer (two buttons; primary 48 px tall) |
| *Coach open:* event log | 960 | 76 | 320 | 152 | 32 px header plus 5 rows |
| *Coach open:* coach | 960 | 228 | 320 | 244 | Content per `learning-ui.md` |
| *Decision tall:* log ticker | 960 | 76 | 320 | 76 | The last 3 rows, newest at the bottom (§3.11) |
| *Decision tall:* coach strip | 960 | 152 | 320 | 48 | Collapsed strip; the coach can't open while the decision is tall |
| *Decision tall:* decision panel | 960 | 200 | 320 | 520 | 36 header, **420 body**, 64 footer at the same coordinates as always (§3.9) |
| *Coach tall:* log ticker | 960 | 76 | 320 | 76 | |
| *Coach tall:* coach | 960 | 152 | 320 | 468 | 32 px header, a section tab row, then the content (§3.13) |
| *Coach tall:* decision panel | 960 | 620 | 320 | 100 | Header and footer only; the End turn sub-label carries the summary |
| Preview dock | 966 | 80 | 308 | up to 336 | In the rail at every moment, never over the board (revision of 2026-12-10, §3.12): below the rail notice, over the log, above the coach strip. A tall decision panel rises under it; the panel's buttons stay clear. |

The vertical budget: strip 28, seven 6 px gaps, a 6 px hand gap, a 36 px midline, four rows of 112, two cost rows of 45, a 67 px peeking hand and a 3 px bottom margin, for 720 in total. The rail rows are unchanged from revision 2, except that the preview dock's alternate position follows the new strip (16, 34 at 1280; 24, 50 at 1920).

### 3.2 Exact rectangles at 1920×1080

The axis is x = 760. Gaps are 10, the hand gap 10, margins 24, strip 40, midline 52, cost rows 66, the peeking hand 100, bottom margin 8. Cards are 119 × 166.

| Zone | x | y | w | h |
|---|---:|---:|---:|---:|
| Opp DON!! deck (a 83 × 116 pile, 70%) | 46 | 0 | 83 | 116 |
| Opponent identity | 161 | 0 | 411 | 40 |
| Opponent hand (backs) | 582 | 0 | 708 | 40 |
| Opp Trash (70%) | 1391 | 0 | 83 | 116 |
| Opp cost area | 161 | 50 | 1198 | 66 |
| Opp Life | 24 | 126 | 127 | 342 |
| Opp Leader slot | 677 | 126 | 166 | 166 |
| Opp Stage slot | 897 | 126 | 166 | 166 |
| Opp Deck | 1373 | 126 | 119 | 166 |
| Opp Character slots 1–5 (pitch 220 = 166 + 10 + gutter 44; outline 234, 298, 1096 × 174) | 237, 457, 677, 897, 1117 | 302 | 166 | 166 |
| Midline band (turn and phase at x 500–1020) | 24 | 478 | 1472 | 52 |
| My Character slots 1–5 (outline 234, 536, 1096 × 174) | 237, 457, 677, 897, 1117 | 540 | 166 | 166 |
| My Life | 24 | 540 | 127 | 342 |
| My Leader slot | 677 | 716 | 166 | 166 |
| My Stage slot | 897 | 716 | 166 | 166 |
| My Deck | 1373 | 716 | 119 | 166 |
| My cost area | 161 | 892 | 1198 | 66 |
| My DON!! deck | 28 | 892 | 119 | 166 |
| My Trash | 1373 | 892 | 119 | 166 |
| My hand (peeks at 60%; 9 cards before overlap) | 161 | 968 | 1198 | 100 |
| Rail header | 1520 | 0 | 400 | 56 |
| Rail notice (two lines at 12 px; full text as its name) | 1520 | 56 | 400 | 32 |
| Event log (coach collapsed / open) | 1520 | 88 | 400 | 608 / 288 |
| Coach (collapsed / open) | 1520 | 696 / 376 | 400 | 48 / 368 |
| Decision panel (44 header, 220 body, 72 footer) | 1520 | 744 | 400 | 336 |
| *Decision tall:* log ticker / coach strip | 1520 | 88 / 168 | 400 | 80 / 48 |
| *Decision tall:* decision panel (44, **748**, 72) | 1520 | 216 | 400 | 864 |
| *Coach tall:* log ticker / coach | 1520 | 88 / 168 | 400 | 80 / 796 |
| *Coach tall:* decision panel (header and footer) | 1520 | 964 | 400 | 116 |
| Preview dock | 1526 | 92 | 388 | up to 596 |

At 1920 the extra width becomes space beside the Character rows and between the Life column and the Leader. It is not used to grow the cards, because height already binds. We leave that space empty on purpose. It is where attack arrows and their labels travel, and the board stays calm.

### 3.3 Life

- **Face down, count visible.** Life is a column of our own card backs, **portrait** as on the playsheet's Life area, at the left edge beside the Character and Leader rows (two rows tall). Each card sits offset by `min(0.34h, (column − h) / (n − 1))`, so 4, 5 or 7 Life stay individually countable (the offset is 29 px for 5 Life at 1280). A count plate shows the number at power size, plus the word "Life" at caption size, at the column's far end from the midline. (Revision 2 laid them landscape in a square box in the Leader row.)
- **Order.** The top of the Life pile is drawn nearest the midline, so "the top card" (digest items 64 and 107) has a visible place. Taking damage animates that card off the stack.
- **Face-up Life** (added face up by an effect, digest item 46) shows face up in its position with a "Face up" chip.
- **0 Life.** The empty box shows "0 Life · next hit loses", with a warning icon, the warning colour and the words. Colour is not the only cue.
- **Hidden.** Life contents are never in the view (ARCH §2.7). Hover shows only the count and the rule ("Life cards are face down; neither player may look", CR 3-10-2).

### 3.4 DON!! deck, cost area and given DON!!

The real DON!! card art is not used. DON!! appear as our own **tokens**: a rounded rectangle at 63:88 with a ◆ glyph, `--color-don` fill. The token is about 0.29 card width (24 × 34 px at 1280).

**Hierarchy** (UX-R4). The number a player needs at a glance is **active DON!!**, so it is the biggest DON!! number on each side. The DON!! deck is the smallest.

- **DON!! deck:** a faded token back plus a caption plate "DON!! deck" over the count at 13 px semibold (caption weight, like the "30 Deck" label, never at power size), so "3" never reads as "I have 3 DON!!". It is an open area (CR 3-3-2), so hover lists its contents, which are always DON!!.
- **Cost area:** one row along the player's edge, the width of the board between the side columns (740 px at 1280, 1214 at 1920), as on the playsheet.
  - **Active group**, at the left: the active count as a numeral at `--num-don` (20 px at 1280, 28 at 1920, bold, tabular) over the word "active", then the upright tokens.
  - **Rested group**, after a divider: "⟳ 3" at 14 px bold over "rested", then the tokens **rotated 90°** in `--color-don-rested`.
  - **Given**, at the row's right end: "+2 given to cards" (12 px), so active + rested + given + DON!! deck add up to 10 without arithmetic on the board.
  - Ten tokens fit without overlap at both sizes; the overlap rule below applies only on tablets.

  Rested DON!! are told apart by four cues: group, rotation, icon and label. When a row runs out of width, its tokens overlap with an even pitch, and the label keeps the exact count. The counts are also the zone's accessible name: "Your cost area: 2 active, 3 rested, 2 given to cards". When the active group is a legal source, it carries the legal ring **and** the ◆ corner glyph like every other legal element (UX-R45).
- **Given DON!!:** shown on the card they boost. There is a BL badge "◆2", and up to 3 token edges peek 3 px below the card's bottom edge, echoing the physical tuck. The card's live power already includes their +1000 each, on its owner's turn only (§2.3). When a card with given DON!! leaves the field, its tokens animate back to the **rested** row (digest item 84). At Refresh they animate to the rested row and then everything untaps (digest item 67), in that order, so the rule is visible.
- **DON!! −X costs** return tokens to the DON!! deck (digest item 86). The animation goes to the deck, not the cost area, and the log line says so.
- **Glance totals.** The midline band does not repeat the DON!! counts. Each cost area's label column is the single home (principle 8).

### 3.5 Deck, trash and hand

- **Deck:** our card back plus a count plate. At 5 cards or fewer, a warning chip shows "5 left" (deck-out loses at once, digest item 3). It is not openable.
- **Trash:** under the Deck, at the right edge along the player's edge (the opponent's at about 70%). The top card face up (the same face treatment as the board), a count plate, and the ▤ "Open" affordance on hover and focus. Clicking it or pressing Enter opens the **trash viewer**. That is a dialog docked over the rail's log area, with a scrim over the rail only. It lists cards newest first with filters by category, and Esc closes it and returns focus. Both trashes are open areas (CR 3-5-2).
- **Your hand:** face up, in the order you chose (ARCH §2.7), centred on the axis between your DON!! deck and Trash, with an 8 px gap.
  - Above 8 cards at 1280 (9 at 1920), cards overlap with an even pitch.
  - The hand **peeks from the bottom edge** at every size in the playmat arrangement (the owner's choice): the top 60% of each card shows. A hovered or focused card **slides up by 42% of its height** so the whole card is visible, and comes to the front (160 ms out, 120 ms back, standard easing; instant under reduced motion). It keeps its hover while the pointer is in the space it left, so it never flickers at the screen edge. A staged Counter rises 12 px, so it never covers your cost row.
  - Drag to reorder (keyboard: `accessibility.md`).
- **Opponent hand:** backs in canonical order (ARCH §2.7), peeking from the top edge, with "N cards". A known card (revealed and still in hand) shows face up at strip size with a "Known" tag, and the preview works on it.

### 3.6 Stage

A square slot to the right of the Leader. When empty, it shows the label "Stage". A rested Stage rotates like a Character. Replacing a Stage animates the old one to the trash first (digest item 79).

### 3.7 Character area

Five fixed square slots. A new Character takes the empty slot **nearest the centre**: 3, then 2, 4, 1, 5. Cards **never move** when a neighbour leaves, which protects spatial memory. One outline in `--color-mat-line` with a small-caps "Character area" label on its midline-facing edge surrounds the five slots, as the playsheet frames the area; empty slots inside it show a fainter dashed outline.

**Playing a sixth Character** (digest item 78) is not a separate screen. The engine owes a `choose` decision, all five Characters get the target treatment with the label "Trash 1 to make room (not a K.O.)", and the decision panel explains the rule.

### 3.8 Midline band: phase indicator and turn counter

The midline band is the board's one fixed status line. It sits between the Character rows, where the eye rests.

- **Centre (on the axis): turn and phase in words.** It reads `Turn 5 · Your turn`, then a five-step phase stepper: `Refresh › Draw › DON!! › Main › End`.
  - **The current phase** is a filled chip with an ▸ marker, `aria-current="step"` and bold weight. Past phases are muted; future phases are outlined.
  - **On the opponent's turn** it reads `Turn 6 · Opponent's turn`, with the opponent identity tag (orange fill plus the word "Opponent").
  - **During a battle** the stepper shows `Main › Battle: Attack › Block › Counter › Damage`. Refresh, Draw, DON!! and End are hidden for the battle, because the full stepper plus the sub-steps does not fit 520 px at 14 px, and they add nothing mid-battle. They come back at End of the Battle (CR 7-1-5). The midline is the only stepper: the battle panel shows only the current step's status, such as "Kaido is considering a block…" (C18).
  - **The turn counter counts game turns from 1**, as the CR does (digest item 71: "no battle on your first turn" is turn 1 or turn 2). Hover adds "(your 3rd turn)".
- **Left: opponent activity.** "Opponent is thinking…" with a static icon plus an animated ellipsis (static under reduced motion). Or the last AI move in a few words ("played Kaido"). It is empty on your turn.
- **Right: the pending-effects chip.** "⧉ 2 waiting" whenever the resolution queue or `pendingTriggers` is not empty (principle 4). Clicking it shows the queue in order in the decision panel.

The band is 40 px high at 1280 and 56 px at 1920. All of its text is 14 px or larger.

**Whose turn, without reading** (UX-R12). Besides the words and the phase-chip colour, a 4 px bar runs along the mat's left edge on the acting player's half (accent on your turn, opponent orange on theirs), and the rail header carries a "Your turn" / "Opponent's turn" chip. Neither is colour alone: the chip has words, and the bar's position (your half or theirs) is the cue.

### 3.9 End Turn and the decision panel

**Revision (owner, 2026-12-09, slice 3; D2).** On a desktop layout the decision panel is drawn **on the board, beside the card or zone it concerns**, for every decision but the idle Main phase: the opening hand, first or second, a block, a Counter, a Trigger, an effect's choice, its order, an optional effect, and the attack's confirm. Its anchor is the attacked card or the staged Blocker, the Life pile for a Trigger, the effect's source card, else the midline. It is 340 px wide, as tall as its content up to 64% of the height, and placed by one rule (above, below, right, left of the anchor; the first place that fits and covers no lit, selected or laid-out card, nor either card of the battle). It keeps the side it took while it is about the same thing. The Hands-on step prompt is placed the same way beside its pile or card. The rail meanwhile shows the log at full height and a resting foot: the question's title, "Answer on the board", and End turn unavailable "after this choice". The sizes below describe the rail's panel, which now holds only the idle Main phase (and, on the stacked rail of §6.4, every decision as before). The card bars of §4.2 stay; the prompt never covers them. Where no place is clear at full height, the prompt is made shorter to fit a clear band and its body scrolls.

The **decision panel** is the single home for "what am I deciding" (principle 8). It docks at the bottom of the rail, next to your hand, because most defensive choices (Counters) come from the hand.

- **Header (36 px):** the decision in words, for example "Your Main phase" or "Counter step · you are defending", plus a `?` that explains the step.
- **Body (148 px at 1280, 220 at 1920):** context and choices for the decision, or the battle panel (§3.10).
- **Footer (64 px at 1280, 72 at 1920):** a **secondary** button (left) and the **primary button** (right, 48 px tall at 1280 and 56 at 1920, at least 136 px wide). Both show their key hint, if they have one, at every density (UX-R47). **Revision (2026-12-22): key hints follow the input.** With a mouse or a keyboard every hint shows, as before. A touch hides all of a game's hints and the next key press (or mouse press) brings them back; a device whose main pointer is a finger starts without them. The last input decides, not the device, because an iPad can have a keyboard. A hint that goes keeps its room, so no button moves under the finger, and its key stays wherever it was in the accessible name. The shortcut sheet keeps its keys. One attribute (`app/src/play/game/keyHints.ts`) and one rule in `play.css` decide it for both layouts.

**Decision tall** (C16, UX-R1). The 148 px body was sized for the idle Main phase. The hardest decisions need more: the defence planner's three lanes (When attacked, Block, Counter) plus the battle maths need about 260 px at 1280. So for a **Block, Counter or Trigger decision, the attack confirm, a battle in progress, and any owed engine decision whose body would otherwise scroll**, the panel grows upward into the log's space:
- 1280: the panel spans y 200–720 (36 / **420** / 64). The log becomes its 3-row ticker (y 76–152) and the coach collapses to its strip (y 152–200).
- 1920: the panel spans y 216–1080 (44 / **748** / 72). Ticker y 88–168, strip y 168–216.
- The footer and the primary button stay at the same coordinates, and the board does not move. **The body never scrolls in a defence**: every lane is visible at both sizes.
- It returns to normal height when the decision is committed. If the coach was open or tall, it returns to that state; nothing the player opened is lost.
- With the coach's DON!! math on, its additions (what the opponent can make, its certainty, the rule footnotes) appear as a "Coach" note inside the battle panel while the decision is tall (UX-R24).

The primary button always sits at the same coordinates. Its label is the action and its outcome:

| State | Primary (key) | Secondary |
|---|---|---|
| Your Main phase, idle | **End turn** (E; sub-label "2 can attack · 3 DON!! unused") | Rewind (U) |
| Source selected | none; the action list is in the body | Cancel (Esc) |
| Attack target chosen | **Confirm attack** (Enter; "9000 vs 7000") | Cancel (Esc) |
| Block step (defending), a Blocker chosen | **Block with Gloriosa** (Enter; "Gloriosa K.O.'d · Life stays 3") | **No block** |
| Defending, nothing staged | **Take the hit** ("Life 3 → 2"; no dedicated key, C8) | **Counter**, disabled with its reason: "stage a lit hand card" |
| Defending, staged but short of the need | **Take the hit** ("Life 3 → 2"; the staging is discarded; no key) | **Play anyway** in warning style ("still hits") |
| Defending, staged enough | **Counter +3000** (Enter; sub-label "survive · 8000 vs 7000") | **Take the hit** ("Life 3 → 2") |
| Trigger revealed | **Activate Trigger** and **Add to hand**: two equal buttons; arrows and Enter, focus starts on Activate (C9). The revealed card is shown in the tall body (§3.12). | — |
| Effect choice | **Done** (Enter; enabled at the minimum count) | Reset |
| Opponent's turn | **Skip to my decision** (S; "stops when you have a choice") | Pause (K); speed control in the body |
| Game over | **Review game** (Enter) | Rematch |

**Defence commits** (C17, UX-R2). A defence always shows two commit buttons, so taking the hit is always one action away and never needs Clear first. Enter never commits a Counter that the engine's `preview` shows still loses: in the "short" state the only button with a key is none, and the wasted counter is an explicit, warning-styled choice. Clear (Esc) lives in the body's Counter lane. The labels follow one pattern: a short verb and the number on the label, the outcome and the resulting numbers in the sub-label ("survive · 8000 vs 7000"). The staged card names are already in the Counter lane, so they are not repeated in the button. The longest label, "Counter +10000", fits the 1280 primary (177 px: the defence footer gives the primary 1.6 shares of its width) with its ↵ hint (UX-V5). `flows.md` F6.3 and `accessibility.md` §3.10 carry the same wording.

**End Turn is not confirmed.** It is rewindable in practice modes (principle 3). The live sub-label carries the information that a confirm would have nagged about. Shortcuts are in `accessibility.md`; this file reserves one key for the primary button.

### 3.10 Battle panel

The battle panel lives in the decision panel's body for the whole battle, from target selection to End of the Battle, on both sides. It is the "DON!! math overlay" of PROMPT's learning UI, made a permanent part of play (teardown decision 3). `learning-ui.md` adds the coach layer on top: the explanations, and the lethal context.

```
Defend your Leader · Kaido attacks                         ?      (header; the midline is the stepper)
Attacker  Kaido (their Leader)                         7000
          5000 + 2000 DON!!
Defender  Your Leader                                  7000
          5000 + 2000 staged (Rocks Pirates)
──────────────────────────────────────────────────────────
✕ Ties go to the attacker                   Need +1000 more
⚠ 7000 vs 7000 still hits. Add Buckin (+1000) to stop it, or take the hit and keep Rocks Pirates.
When attacked  [Newgate: trash 1 → Leader +3000]
Block          [No block ✓] [Gloriosa 1000 · K.O.'d]
Counter        [Rocks Pirates +2000 ✓] [Buckin +1000] [No Authority +2000 · 1 DON!!]
               Click lit hand cards to stage                    [Clear Esc]
[ Play anyway · still hits ]                  [ Take the hit · Life 3 → 2 ]
```

- **Numbers:** attacker power and defender power at `--num-battle` (28 px at 1280, 36 px at 1920), tabular, right-aligned so the digits line up. Each has a one-line breakdown from `preview` (ARCH §2.1): base, DON!!, effects, staged Counters.
- **Gap and result:** one line with an icon, a word and colour together, styled by **your** perspective (UX-R19), so the icon and colour say whether the result is good for you and the words stay the same:
  - defending: "✕ Hit lands" or "✕ K.O. · Gloriosa" in danger colour; "✓ Attack fails" in success colour;
  - attacking: "✓ Hit lands" or "✓ K.O.s King" in success colour; "✕ Attack fails" in danger colour.

  When it is a tie, the line says "Ties go to the attacker" (CR 7-1-4-1). The need is stated as "Need +1000 more", the smallest step that reverses the result.
- **Counters available:** from your hand, as a count and a total: "3 cards, up to +5000". [Counter] Events show their DON!! cost, and affordability comes from `legalActions`. Each listed Counter is also lit in the hand. Clicking a lit hand card stages it and updates every number at once through `preview`.
- **Live in every step:**
  - **Block step:** the panel lists the legal Blockers with the projected result for each ("Nami 5000 vs 7000 → Nami is K.O.'d").
  - **Choosing a Blocker:** the arrow re-routes to it on the board, and the defender line changes.
  - **Counter step:** staging and unstaging update everything.
  - **Damage step:** the panel shows the result for 600 ms at 1× before the Life card moves.
- **Attacker's side** (your attack): the defender line shows their power. The need line reads "They need +3000 to survive · 4 cards in hand". Any estimate of their Counters carries a certainty word (principle 9) and belongs to the coach, not the panel.
- **Double Attack and Banish** add a line: "Double Attack: 2 damage" or "Banish: Life card is trashed, no Trigger".
- **On the board, at the same time:** a 4 px `--color-attack` arrow runs from the attacker to its target, dashed while you are choosing and solid once declared, with a ⌖ on the target. Both power plates grow 1.25×. The Blocker re-route bends the arrow and adds a "Blocked by Nami" label. The whole line draws **over** the cards (`--z-arrow`), from the attacker's edge to the ⌖, so a card standing between the two never hides it; only the battle plates and chips draw above it (owner, 2026-11-30: a line under the cards was hard to see).

### 3.11 Event log (always visible)

**Overridden in playmat mode** (§6.5): the log is one tap away, on the last move or in the ≡ menu.

- **One line per player-level move**, grouped by `intentId` (ARCH §2.3). A chevron expands a line into its engine actions. Turn headers separate turns: "Turn 5 · You".
- **Rows and targets** (UX-R37). Each line is a row at least 24 px tall. "Why?" is a 24 px chip, and card names are links inside the row's text (the inline exception of WCAG 2.5.8 applies to them; the row and the chip meet the 24 px size on their own).
- **Never truncated** (UX-R20). A line wraps to a second row instead of ending in an ellipsis, with a hanging indent, so the numbers at its end are always visible. The decision panel's header and the battle panel's breakdown lines wrap the same way.
- **Line anatomy:** `[You|Opp tag] verb phrase · numbers`. For example: "Opp · Kaido attacks your Leader · 9000 vs 5000", "You · Counter: Nami +1000 · 5000 → 6000", "Hit · your Life 4 → 3". The actor tag is a filled chip with a word (You / Opp), so the actor is never shown by colour alone. The verbs and numbers are the battle panel's own, so the two never disagree.
- **Linked cards:** card names in a line are buttons. Hovering or focusing one highlights the card on the board and opens its preview. On your own moves in practice modes, a "Rewind to here" action appears.
- **Scroll:** newest at the bottom, and it auto-follows unless the user has scrolled up. Then a "↓ 3 new" pill appears.
- **Semantics:** `role="log"`. Screen-reader announcements go through a separate live region (`accessibility.md`), so the visual log can be dense without being chatty.
- **Never fully hidden.** When the coach or the decision panel is tall, the log keeps a ticker of its last 3 rows (76 px at 1280, 80 at 1920). A wrapped line shows whole; older rows drop off the top.

### 3.12 Hover, long-press and focus preview

**Overridden in playmat mode, see DECISIONS 2026-12-22** (§6.5): press and hold shows the card for as long as the finger is down, and letting go closes it; nothing is pinned. With a mouse or the keyboard the preview still opens and can be kept, over the board and clear of the prompt, because there is no rail. The rest of this section stands for the normal layout.

**Revision of 2026-12-22 (owner): the rail is a stack.** The preview keeps its place at the top of the rail, and the sections under it move down to make room: nothing in the rail is drawn over anything else (`rail/stack.ts`). The log gives way first, then the open coach, then the tutorial step's explanation; under 250 px the preview drops its picture, and under 96 px it is its title bar. The decision, "Do this" and their buttons never give way. The preview and the log can be minimized to a title bar or removed, the coach removed, Study, Watch and the tutorial's step minimized; the game menu brings back what was removed. Where the text below says the preview covers the log or the panel, this paragraph wins.

**Revision of 2026-12-27 (owner).** A preview that stays can be pulled bigger by any corner, or by the button in its title bar, and may then cover the board; everything under its title bar scrolls as one. DECISIONS 2026-12-27.

**Revision of 2026-12-10 (owner's review of 2026-12-09, D2).** The preview has one place, inside the rail, and never covers the board: the placement search over the board, the smaller sizes it fell back to and the drag bar are gone. It is as tall as the card's text needs, up to its place's height. A passing preview's text fades at the bottom edge when it is longer than the box; a click keeps the preview, and its text then scrolls. The preview that stays follows the selection: selecting a card by any means shows that card and ends a passing preview of another. Where the text below says otherwise, this paragraph wins.

The preview shows the card bigger, with our own rendering of its text, so it is legible whatever the image source. It has five parts:
- **The art.** The full scan, SAMPLE watermark included (`card-face-study.md`), or the text card if the image fails.
- **Identity:** name, ID, category, colours as words, types and attribute.
- **Stats:** printed and live cost, power and counter, with a breakdown of each live value ("7000 = 5000 base + 2000 DON!!, your turn only").
- **Effect and Trigger text** at `--text-md`, with an "Effect not automated" warning chip for unscripted cards (ARCH §2.4).
- **Active modifiers** with their durations ("−1000 until end of turn, from Kaido").

**The dock** (UX-V1). In the normal rail it is 400 × 384 at 1280 (x 872, y 80) and 480 × 644 at 1920 (x 1432, y 92): over the log and coach and the board's right margin, **below the rail notice and above the decision panel**, so it never covers the disclaimer, the rail header or the panel. **While the decision panel is tall** (§3.9) there is no log or coach to cover, so the dock opens at its alternate position, the board's top-left: 400 × 384 at (16, 40) at 1280 and 480 × 644 at (24, 60) at 1920. It never covers the tall panel, so while you choose Counters from the hand you can read a card and see the battle maths at the same time. The preview follows focus: when focus moves, it closes and reopens for the newly focused card after the dwell, placed by the rule below, so it never sits over the focused element.

**Placement rule (WCAG 2.4.11 Focus Not Obscured).** Before opening, the dock checks whether its default rectangle intersects the rectangle of the **focused or hovered element**. That element is the one being previewed or, for a log link, the link itself. If it does, the dock opens at its alternate position: the board's top-left (x = margin, y = strip + gap). If both positions intersect, which no layout here produces, it shrinks to the free side. Whatever a scrim covers (the trash viewer's, the pinned inspector's) is inert, so focus can never land under it.

**The Life-card reveal (Trigger)** is not a dock or a tray: while the decision is tall, the revealed card (art, name, [Counter] and [Trigger] text, "Only you see this") renders **inside the decision body** above the two consequences. It uses about 290 of the 420 px at 1280. Hidden-zone reveals that are not owed decisions in a tall panel (C2's reveal tray, "look at the top 5" during your Main phase) dock over the log below the rail notice, with a rail-only scrim, and the log and coach under the scrim are inert. The preview never takes focus and is `aria-hidden`, because the card's own accessible description carries the same information.

| Trigger | Behaviour |
|---|---|
| Mouse hover | Opens after 250 ms. Moving to another card swaps instantly (hover intent). Closes 150 ms after the pointer leaves the card and the dock. |
| Keyboard focus | Opens after **400 ms of dwell**, so arrowing through a row doesn't flash. A setting "Preview on focus" (default on) controls it. Esc hides it until focus moves. A key toggles it on demand (`accessibility.md`). |
| Long-press (touch) | 450 ms (built 2026-12-07). Opens **pinned** with a visible ✕, on any face-up card, without selecting it (a tap selects and shows the action bar, and also keeps the preview). The lift after it is not a tap. A tap outside closes it. Moving more than 8 px before 450 ms cancels it and starts a drag instead. |
| Drag in progress | Suppressed. |

Raised hand cards, popovers and the dock all keep the focused element visible. The rail and decision panel are columns, not overlays, so sticky chrome never covers focus.

**One preview; a click keeps it (owner, 2026-11-30).** There is no separate detail view. The preview appears on hover or focus and is then *passing*: hidden from assistive technology, nothing focusable inside, gone when the pointer or focus leaves. A click on any face-up card (or `I`, Enter on a card that cannot act, or Details on the action bar) **keeps** it: the same box in the same place becomes a non-modal dialog named "Card details: <name>", described by the card text, with a real close button, a line saying where the card is, and a scrollable text region. Nothing is darkened and nothing under it is inert: the board, the action bar and the decision panel keep working. A click never moves focus into it; the keyboard paths do, so it is read. While one card is kept, hovering another card shows that card in passing, and the kept card returns when the pointer leaves. A preview kept by selecting your own card goes when the selection ends; one kept on a card that cannot act stays until ✕ or Escape (Escape steps out of targeting and selection first). The card's actions are never in the preview: they are on the card's action bar (PD-9).

*Superseded:* revision 4's centred detail view (a modal with the scan at reading size, value tiles and a scrim). The owner found it showed the same information as the preview, bigger and in the way. Its text follows for the record.

**The card detail view** (revision 4, the owner's request: "when any card is clicked there needs to be a detail view that gives you the card info in an easier to read way"). It replaces revision 2's pinned inspector and its action popover; it is the same component as the preview dock, pinned.

- **How it opens.** A click on any face-up card, Enter on a focused card, or `I`. Clicks that answer a question the board is already asking keep their meaning: a lit target in targeting mode, a recipient in DON!! mode, a Blocker or Counter while defending, a pick in a choice.
- **What it is.** A dialog centred over the board (the rail stays visible), with a scrim over the board. On the left, the bare scan at reading size: as tall as the window allows, up to the scan's native 838 px (470 × 656 at 1280×720, 687 × 960 at 1920×1080). On the right, a panel in our own type (320 px at 1280, 420 at 1920):
  - name; number, category, colours and types;
  - Cost, Power, Counter and Life as large figures, the live value in the buff colour where it differs from the print, with the reason in words below ("7000 = 5000 base + 2000 DON!!");
  - where the card is and its state ("On your field · rested · 2 DON!! given");
  - the effect text, one effect per paragraph with its timing word set apart, [Trigger], and the "Effect not automated" note where it applies; it scrolls inside the panel if long;
  - **the card's actions**, as a menu: "▶ Play · rest 2 DON!!", "⚔ Attack…", "◆ Give DON!!…", "✦ Activate: …", each with its key. An action that is not available is listed disabled with its reason ("Play: not enough DON!!"), which is where an unlit card's `whyNot` now shows. The first available action has focus when the view opens, so Enter then Enter still plays a card.
- **Motion.** The scan grows out of the card that was opened (200 ms, decelerate) and the panel fades in behind it (160 ms after 60); instant under reduced motion.
- **Closing.** Esc, the ✕ or a click on the scrim. Focus returns to the card, and the selection the view made is dropped. Tab stays inside the dialog; everything under the scrim is inert.

### 3.13 Coach dock and reflow

The coach is a **collapsible panel in the rail**, between the log and the decision panel. It is never a modal. `learning-ui.md` owns its content.

| Coach state | 1280 height | 1920 height | Log height (1280 / 1920) | Decision panel | Board |
|---|---|---|---|---|---|
| Collapsed (default) | 48 | 48 | 348 / 608 | normal | unchanged |
| Open | 244 | 368 | 152 / 288 (≥ 5 rows) | normal | unchanged |
| Tall | 468 | 796 | 3-row ticker (76 / 80) | header and footer only (100 / 116) | unchanged |
| (Decision tall, §3.9) | 48, strip only | 48 | 3-row ticker | tall | unchanged |

**Tall is entered only by the player** (C5, UX-R6): asking for lethal tier 3, starting the guided count, or expanding a hint or a "why" that does not fit "open". The coach never goes tall on its own. Tall is available only while the decision panel is a summary, which means your idle Main phase. There the body only repeats what the End turn sub-label already says ("3 can attack · 10 DON!! unused"), so collapsing it to its header and footer loses nothing. In the open and tall states the coach's five sections are one tab row (Hint · Why · Lethal · DON!! math · Tempo) and only the chosen section shows, so no height goes on five stacked headers, which gives lethal tier 3 about 400 px at 1280: its claim, certainty, the numbered line with Show and "Do step 1", and the outcome all fit without scrolling at Standard verbosity.

**An owed decision wins.** If a decision arrives while the coach is tall or open (you start an attack, or the opponent attacks you), the decision goes tall and the coach drops to its strip; its content and section are kept, and the Lethal badge reads "line kept". Committing the decision restores the coach. **Guided count step 4** ("Split your DON!!") runs on the board itself, in a labelled **sandbox** mode: the midline shows "Sandbox · nothing is played", the attackers show their "stop: 4000" chips and numbered ghost arrows, and the coach is the questionnaire (`learning-ui.md` §3.2). "Leave sandbox" (Esc) restores the real position.

**The board does not reflow when the coach opens.** The coach takes height from the log (and, when tall, from the decision panel's summary body), never width from the board. This is deliberate: a board that shifts when help appears punishes the player for asking (principle 8). The panel animates its height over `--dur-slow` (instant under reduced motion). Focus moves into the coach only when the player opened it by keyboard. The collapsed header still shows the coach's live state ("Lethal: off", "Hint ready"), so nothing the coach knows is hidden behind the collapse.

### 3.14 Mulligan

(C20.) The opening hand fans out **over your empty Character row**, which is empty before turn 1, at most 1.15 × the hand-card size (97 × 135 at 1280, 145 × 202 at 1920), centred on the axis. The fan never covers your Leader: at 1280 the Character row ends at y 455 and the Leader slot starts at y 463, so a 135 px card centred on the row (y 329–464) is moved up 4 px to clear it. Keep and Redraw are in the decision panel (one home, principle 8), with Keep on the left; the hand is a readable list for screen readers, and `I` inspects a card. Life is not placed yet ("Life · placed after the mulligan").

---

### 3.16 The spread, card-sized DON!! and the fanned hand (owner, 2026-12-02)

This section revises §3.4 and §3.5 and adds the spread. Where it disagrees with them, or with the coordinate tables in §3.1 and §3.2, this section and `app/test/layout.test.ts` are right.

- **Budget.** Four card rows, this player's cost row at one card height, the opponent's at 0.4, and a hand peeking at 0.3: 5.7 card heights plus the fixed bands. Cards are 76 × 106 at 1280×720 and 112 × 156 at 1920×1080.
- **DON!! cards** are card-sized on the playmat. Your row: the active count, active DON!! upright and overlapping (a step of 0.42 card widths), a divider, the rested count, rested DON!! turned on their side (a step of 0.36 card heights), "given" at the right. Both groups close up together when the row is short. The opponent's row is 0.4 card heights: their DON!! cards are full width, hang from under the row's top edge and are cut off by it. The active group is still one button; DON!! cards are drawing only. A dragged DON!! is card-sized.
- **The hand** peeks at 30%. Cards step 0.84 card widths, tilt up to 9° away from the middle and drop up to 7% of a card height toward the ends. A hovered, focused or selected card straightens and slides up whole. A staged Counter rises 14 px.
- **The spread.** Cards laid out large (up to 2.6 board-card widths) across the middle of the board over a dimmed board: one row up to 8 cards, two up to 20, three beyond; overlapping when they do not fit. One row is fanned a little (up to 5°). A hovered or focused card straightens, lifts 10 px and shows the preview, which sits over the log while a spread is open.
  - **A look** (a search of the deck's top cards; a choice from a trash or a deck): title "Choose from these cards", the engine's prompt, "N of M chosen". Cards that cannot be chosen are greyed and labelled "Can't be chosen". A click chooses or un-chooses. Under the cards: **See the board** (puts the cards away; "Show the N cards" brings them back), **Clear**, and **Confirm choice** (or **Take none**). The panel keeps its list and Done for the keyboard and screen readers.
  - **The hand:** "Spread hand" beside the hand, or **V**. Title "Your hand". A click on a card puts the hand back with that card selected. **Put the hand back**, V, Escape or a click on the dimmed board closes it. Not offered while a hotseat hand is hidden.

### 3.15 Checked against the official playsheet

The zone positions were checked on 2026-11-28 against the Play Guide's playsheet diagram (https://en.onepiece-cardgame.com/play-guide/, the numbered zone figure under "Playsheet"). The repo keeps no copy of the diagram or its artwork; this is the written record.

| Playsheet zone (number in the diagram) | Position on the playsheet | Ours |
|---|---|---|
| 1 Character area | The full-width row at the top of the sheet (the edge nearest the opponent), right of the Life area | The row nearest the midline, centred on the axis, five fixed slots |
| 8 Life | A tall column at the left edge, as high as the Character area and the Leader row together; cards stacked down it | The same: a column at the left edge beside the Character and Leader rows |
| 2 Leader | Middle row, right of centre | Middle row, on the board's axis (our axis rule, §1); the playsheet's left half of this row holds a printed phase list, which our midline stepper replaces |
| 3 Stage | Middle row, right of the Leader | The same |
| 4 Deck | Middle row, right edge | The same |
| 7 DON!! deck | Bottom row, left edge (under Life) | The same, full size on your side, about 70% on the opponent's |
| 6 Cost area | Bottom row, the wide middle | The same, one row of tokens |
| 5 Trash | Bottom row, right edge (under the Deck) | The same, full size on your side, about 70% on the opponent's |

Departures, each for a reason: the Leader sits on the axis rather than right of centre, so both Leaders, the centre Character slots, the turn indicator and the hand share one vertical line (§1); the bottom row is shorter than a card on screen (0.4 card heights), because tokens are smaller than cards and the height budget binds (§2.1); the opponent is mirrored, not rotated (PD-2); zone numbers, the logo and the sheet's printed lettering are not reproduced.

## 4. Input model

**The preview can be moved (owner, 2026-11-30).** It carries a bar: drag it to move the preview anywhere (the place is remembered on the device, `optcg.dockPos`), ↺ puts it back, ✕ closes it. On the passing preview these are pointer-only spans (it must hold nothing focusable, M3-30); on the kept preview ↺ and ✕ are buttons. Moving is a convenience with a default place, so it needs no keyboard equivalent.

### 4.1 Two rules: drag moves your cards on your side; everything else is select, button, target, Confirm

The owner's rule (2026-11-30, PD-9), which replaces "click first, drag as an accelerator" (PD-3):

1. **Drag and drop moves your own cards onto your own side of the board**, and nothing else: a hand card to your Character area or Stage slot, a DON!! onto one of your cards, a card to your trash when the game asks for one, a revealed Trigger card to your hand.
2. **Every other action** (attack, block, counter, an ability, an effect's targets) is: select your card, press the **button attached to that card** that names the action (the action bar, §4.2), choose a lit target by tapping it or drawing a line to it, then press **Confirm** on the card.

So whether a move is a drag depends on one thing: does one of your cards end up somewhere else on your side. Every drag keeps a button and a keyboard path (WCAG 2.5.7, `accessibility.md`), and touch uses the taps.

**Built so far (slice 1, 2026-11-30):** the action bar and the attack flow. Block, counter, abilities, effect targets, and the trash and Trigger drags follow in slice 2 once the owner has tried the attack; until then they keep their earlier inputs.

### 4.2 Selection model

There is at most **one selected source** at a time. The board is always in one of five modes, and the decision panel names the mode.

1. **Idle.** Legal sources are lit (§2.5).
2. **Source selected.** Click one of your cards that can act. The **action bar** appears, attached to the card's top edge (below it when there is no room; never on the card's face, because a board card at 1280×720 cannot hold readable buttons). It is a row of buttons, one per action, each at least 32 px tall, and the decision panel lists the same actions:
   - "Play · rest 3 DON!!"
   - "Attack"
   - "Give DON!!"
   - "Activate" (the ability's text is the button's name and tooltip)
   - "Details", which moves focus into the card's kept preview (§3.12), so the keyboard and screen readers can read it. The preview shows the card only; it never carries the actions.

   An illegal action that a player might expect appears disabled, with its `whyNot` reason on a line under the buttons ("Attack: played this turn, no [Rush]"). That is the only place a disabled action is shown. Focus moves to the first usable button; arrow keys move along the bar, and each action's letter (P, A, +, E, I) works from it.
3. **Targeting.** "Attack" on the bar (or `A`) lights the attacker's legal targets with ⌖, and the bar reads "Choose a target: tap it or draw a line to it" with Cancel. Tap a lit target, or draw a line from the attacker to it (§4.3). A line drawn straight from the card, without pressing Attack first, does the same.
4. **Confirm.** The bar's button reads **Confirm**, beside Cancel; a dashed line runs from the attacker to the target, and the battle panel shows the preview with its own "Confirm attack". Enter confirms and Esc steps back one mode.
5. **Committed.** The engine applies the action, the log writes the line, and the board returns to idle. In DON!! mode it stays in DON!! mode (below).

**Click outside or Esc** steps back one mode. Clicking a card that cannot act (an opponent's card, or one of yours outside your Main phase) keeps its preview open (§3.12).

**Outside your Main phase the same bar carries the decision (slice 2, 2026-11-30).** *Defence:* on the card that defends (the staged Blocker, else the attacked card): the running total in numbers and words, Confirm block / Confirm Counter +N, Take the hit, Clear. *An Event [Counter] in hand:* select it; its bar has Activate Counter. *An effect's choice:* on the card whose effect it is, when it is yours and on the board: the prompt, "n of max", Confirm choice (or Choose none). *A Life card:* beside your Life: Use Trigger, Add to hand. These bars never take focus: the decision panel keeps it, with its own rule that Enter never sends a Counter that still loses. They show only while your hand is shown. Two drags join §4.3: a card you must trash onto your trash pile, and a Life card you keep onto your hand.

**Playing a card.** Drag the hand card to your Character area (§4.3), or select it and press "Play" on its action bar. If the card has no choices to make, it is played (no confirm; Rewind undoes it). If it does have choices (On Play targets), they follow as an effect-choice decision in the decision panel (`flows.md`).

**Giving DON!!** There are two paths, and both produce one log line and one rewind step per recipient.
- **DON!! mode (fast):** click your cost area's active row, or a token in it. The decision panel says "Giving DON!! · 4 active". Every legal recipient, meaning your Leader and Characters, lights with ◆. Each click on a recipient gives 1 DON!!, and its badge and power tick up at once. The mode stays on until you press Esc, click empty mat, click Done, or run out of active DON!!. Consecutive gives to the same card share one `intentId`, so the log reads "Give 3 DON!! to Zoro".
- **From the card (precise, and the keyboard path):** select the card, then "Give DON!!". A stepper `− 1 +` (up to your active count) and a Give button appear in the popover.

**Counter staging and multi-pick** use the staged and chosen states (§2.5). A pick is offered only while the choice can still be completed. The UI sends picks to the engine in canonical order on commit (ARCH §2.3). `flows.md` owns the scripts.

### 4.3 Drag

Built in M11 (`app/src/play/game/drag.tsx`), to the owner's brief: "dragging and dropping to the allowed spots on the board; the interactions and transitions should feel natural and purposeful". A drag is the same move as the button path, read from the same legal actions; it can do nothing a button cannot. Under the 2026-11-30 rule (§4.1) the first and third rows are drags proper (your card moves on your side); the second is the attack's aiming line, which chooses a target and never commits.

| Drag | Allowed spots (lit, each with a label) | On drop |
|---|---|---|
| A playable hand card | Your Character area for a Character or an Event ("Play here · rest 2 DON!!"); your Stage slot for a Stage | Same as Play, through the same "this wastes DON!!" check. The card takes the next free slot (§3.7). Choices follow in the decision panel. |
| Your attacker | Each legal target ("Attack · 9000 vs 5000") | Goes to the **confirm** step with the battle panel. It is not committed on drop. |
| An active DON!! (a token or the active group in your cost area) | Each legal recipient ("+1000 · 7000 → 8000") | Gives 1 DON!!. Drag again for more. |

- **Start.** After 6 px of movement with a mouse or pen, or 8 px by finger, in any Main-phase mode but the DON!! count stepper (so a line can be drawn after pressing Attack, or to re-aim before Confirm). A press without movement is still a click or a tap (the action bar). A finger held still for 450 ms is a long press, never a drag. A second finger calls a drag off.
- **Pick-up.** A hand card lifts (scale 1.06 with a slight overshoot, the `--elev-drag` shadow) and leaves a dashed outline at home. A DON!! lifts as one token. An attacker does not move: an arrow runs from it to the pointer, because an attack aims, it does not travel. **By finger** the card rides above the fingertip (its bottom edge 14 px above it), rising there from under the finger, and a soft mark shows where the finger is.
- **While dragging** (reworked 2026-12-07, `motion.ts`). The card follows the pointer exactly, once per frame, with pointer capture. It leans into the motion (up to 6°, from a smoothed speed) and straightens when the pointer stops. Within 36 px of a spot, the spot pulls the card toward it. Over a spot, its ring thickens: a spot that is a card snaps the card to its centre, and the card under it brightens. An area spot snaps the card to **the place it will really go**, at that place's size, outlined faintly: the free Character slot nearest the centre (§3.7), the Stage slot, the trash pile. Only the allowed spots light; every other card steps back to 45%. Over nothing, the cursor says "no drop". The hover preview stays closed. A near miss still lands: 8 px around a spot, 24 px by finger (where the card, not the finger, is judged).
- **Drop.** On a spot: the card flies to its place and the move is made. A played card **hands over** to the real one where it landed, with no second arrival; a card dropped on a card or a pile fades into it. Anywhere else: it springs home with a small overshoot and a shake, and "Not there" shows at the pointer for a moment; nothing reaches the engine. Esc: home without the shake. A new press while a card is still springing home puts it home at once.
- **Labels** on spots are the one place text may cross a card's edge, and only while a drag is in progress.
- **Reduced motion** (the system setting or the app's own): no lift, lean, pull, overshoot or flight; the card moves with the pointer and the move is made at once. The spots, the outline and the arrow still show. **Effects "Calm"** keeps the snap and the flight and drops the lean and every overshoot.
- A drag never commits anything that click mode would confirm (PD-3). Hand reordering by drag is not built.

### 4.3a The hands-on table (2026-12-07)

The owner: "a setting that makes me do everything like trashing cards, setting up my DON, resting cards ... as real as possible". **Settings → Play → Hands-on table** (off by default; also in the game menu), in games against the AI. With it on, the table's bookkeeping the game would do at once is left for the player, by group: the deal and the start of the turn; paying costs; attacking and blocking; clean-up; effects (each a checkbox).

- **What it is.** A presentation layer (`app/src/play/game/chores.ts`). The engine applies each action whole, as always; the app reads that action's events for the human's own seat, turns each piece of bookkeeping into a step, and draws the board **as it was before the steps still to do** (`stage`). Records, reviews and replays are the same with it on or off (a unit test plays one game both ways).
- **What waits.** While a step is pending there is no decision for the human and the AI does not move: at a real table the opponent waits too. The opponent's own bookkeeping stays automatic.
- **Order.** Steps are done in the table's order (DON!! back from your cards, stand up, draw, place DON!!; rest DON!! to pay, then the card's [On Play]). A run of steps of one kind may be done in any order (stand up any of three rested cards first).
- **Gestures** (each with a click and a key path):

| Step | Gesture | Click | Key |
|---|---|---|---|
| Draw (and the opening 5) | Drag the deck to the hand | The deck | Enter |
| Place Life cards | Drag the deck to Life | The deck | Enter |
| Place DON!! | Drag from the DON!! deck to the cost area | The DON!! deck | Enter |
| Rest DON!! to pay; stand DON!! up | Sweep across the cost area (one DON!! per 22 px) | The cost area, once per DON!! | Enter |
| Stand a card up; turn an attacker or Blocker sideways | — | The card | Enter |
| DON!! back from a card | Drag from the card to the cost area | The card | Enter |
| A card to the trash, hand or deck | Drag it there | The card | Enter |

- **The chore bar** takes the decision panel's place: the step in words, how to do it, **Do it** (Enter, one step) and **Do the rest** (D, every step left). The lit pile or area, and a "Stand up" / "To trash" tag on the card, show where. A press on another of your piles shakes the bar and does nothing.
- **Not in it:** shuffling, the mulligan's put-back, the order of searched cards (the engine asks where order matters), a [Trigger] card being resolved (it is not on the board), hotseat, the tutorial, review and watch mode.

### 4.4 Keyboard (summary; `accessibility.md` owns the key map)

- Tab moves between zones, one stop per zone, in the order of §1 (decision panel straight after the hand). Arrow keys move within a zone (roving tabindex; the zone remembers its last card), Up and Down jump to the zone above or below, Enter or Space selects, and Esc steps back. `P` jumps to the decision, and `G` then a letter goes to a zone.
- Every mode in §4.2 is reachable. Targets are cycled with the arrow keys in targeting mode.
- The primary button has one dedicated key in every state, shown on the button (E, Enter, S), **except Take the hit**, which is reached by Tab or focus, then Enter (C8): a defence deserves a deliberate action, and Strict mode cannot rewind it.
- The clickable wireframes implement this model (`wf.js`): one stop per zone, arrows, Up/Down, `P`, `G` + letter, `A`, `+`, `E`, `U`, `S` and the skip link.
- Focus is never moved by the AI's actions. When a decision arrives for the human, focus goes to the decision panel's first choice, and a live-region announcement accompanies it.

---

## 5. Pacing of AI turns

**Target:** a typical AI turn takes **8 s or less at 1× speed**, including animation and excluding the time the human spends in their own Block, Counter and Trigger decisions (ARCH §4.1).

### 5.1 How a move is shown

Each AI move plays as **highlight → move → dwell**, then the log line. The source card gets the orange ring and a word chip for `--dur-highlight`. The card or token travels for `--dur-move`. The board then holds still for `--dur-dwell` (plays) or `--dur-dwell-attack` (attacks and battle results) so a person can read the result. Moves never overlap. The next move's highlight starts only after the previous dwell ends (principle 4).

**Why the dwell is at least 400 ms** (C12, UX-R21). A single fixation takes about 250 ms, and reading a changed number and its card takes two or three. The first budget's 240 ms dwell was below the time needed to read a result. Plays now hold at least 400 ms and attacks and results at least 600 ms at 1×. `flows.md` F21 points here instead of keeping its own table.

### 5.2 Time budget at 1×

| Segment | Duration at 1× | Notes |
|---|---:|---|
| Refresh + Draw + DON!! | 700 ms | One composite animation: given DON!! return rested, then untap, then draw, then the new DON!! arrive. The worker starts `planTurn` at the **start** of this segment, because these steps are forced. |
| Visible thinking (Warlord) | **measured 1.8 to 4.1 s** (design target was ≤ 1,800 ms) | The plan plus each re-search, minus the overlap with the segment above (measured 2026-11-17, 11 turns, `docs/benchmarks.md`). Rookie and Pirate: 0. Emperor: measured 7.0 to 9.2 s, and the UI says "The Emperor thinks longer". |
| Each main-phase move (play, give DON!! group, activate) | 760 ms | 120 highlight + 240 move + **400 dwell** |
| Each attack declaration | 360 ms, then the human's decision | 120 highlight + 240 arrow. If you owe a Block or Counter decision, your decision is the dwell (excluded from the budget). If you owe none (no Blocker, no counter in hand, auto-skip on), a **600 ms** hold follows so the attack can be read. |
| Each battle result (hit, K.O., attack fails) | 960 ms | 360 Life flip and travel + **600 dwell** |
| End Phase | 300 ms | |
| **Typical turn, Pirate** (0 visible thinking): 3 moves, 3 attacks (2 with a decision from you), 3 results | **≈ 7,800 ms** | 700 + 2,280 + 1,080 + 600 (the one attack with no decision) + 2,880 + 300 |
| **Typical turn, Warlord** (measured, ≤ 6 moves) | **3.5 to 6.2 s measured** (design estimate ≈ 9,200 ms with 1,800 ms of thinking) | See the compression rule below; 7 to 11 moves took 7.5 to 10.8 s |
| Heavy turn, Warlord: 6 moves, 4 attacks, 4 results | ≈ 13,200 ms, compressed to ≈ 12,300 ms | |

**Compression rule.** Once the AI's turn has spent **6 s** of board time at 1× (the human's own decisions and any wait on the worker left out), the dwell on **non-attack** moves (plays, DON!! groups, activations, its own effect picks) drops from 400 to 240 ms for the rest of that turn. It is decided from what the player has already seen, never from the plan's queued length: the plan's length depends on the AI's hidden hand, so compressing up front would tell the player a long turn is coming (DECISIONS 2026-11-05; flows F21 already said "after 6 s"). Attacks and battle results keep their full 600 ms, because the human must follow every attack aimed at them (principle 10). Compression never applies under 0.5× or in step mode.

**The 8 s target, honestly.** With the longer dwells, a typical turn meets 8 s at Rookie and Pirate (the vertical slice's tier) but not at Warlord, which runs about 1.2 s over after compression because its up to 1.8 s of visible thinking is real. *(Measured 2026-11-17: the Warlord turn is shorter than this estimate, 3.5 to 6.2 s for 6 moves or fewer and at most 10.8 s for 11, although the wait on the worker is longer than the 1.8 s allowed, 1.8 to 4.1 s; the harness's games (the player ends each turn at once) may give shorter turns than a real game. The 8 s target is met by typical Warlord turns, not by Emperor.)* We do not hide that by cutting the attack dwell. The owner session (OQ-4) times a clickable prototype at 1× and decides between accepting ≈ 9.2 s for Warlord and starting its plan during the human's End Phase.

**Measured against the 8 s requirement in the app's millisecond mode (M10 fix round, M10-R3): missed.** The 8 s target for a typical turn stays the requirement. In the mode players get (real milliseconds, not iteration budgets) the Warlord's typical turn of 6 or 7 moves takes **9.2 s** (9.19 to 9.20 s on three machines, because the search runs to its budget, so this is not noise), and the wait on the worker is **2.3 to 4.3 s** against the 1.8 s above. The nightly bounds are therefore a typical turn at 12 s (1.5 times 8 s) and the wait at 6 s, each printing the requirement and the observation (`app/e2e/warlord.spec.ts`); the miss is recorded in BACKLOG §14 and is reported, not accommodated. The options to close it are in BACKLOG §14.

**The considering beat.** `flows.md` G5 keeps a uniform 600 ms "considering…" beat before every AI defensive decision (Block, Counter, Trigger), whether or not the AI is slow, so its timing never leaks what it holds. That beat is not "thinking": it is shown on every AI defensive decision, which happens during **your** turn's battles, so it is outside this AI-turn budget.

**Thinking only when it is real.** The "thinking" state appears only if the animation queue is empty **and** the worker has not answered within 300 ms. That avoids a flicker on every move. In thinking:
- the midline left reads "Opponent is thinking…";
- the opponent identity chip shows "Thinking";
- the decision panel shows an indeterminate bar (a static "Thinking" label under reduced motion) and the speed control.

Every AI decision on your turn (Block, Counter, Trigger, and optional effects and their choices, as flows F21.2 says) shows the uniform 600 ms considering beat above, and never the "thinking" state: on your turn its presence would depend on whether the AI had a choice (M5a review M5a-01). The search runs during the beat.

### 5.3 Controls

- **Speed** (C11): one segmented control everywhere, **Step · 0.5× · 1× · 2× · 4×**, in the decision panel during AI turns and in Settings; `[` and `]` move along it. It scales highlight, move and dwell by 1/speed. Think time does not scale. At 4×, attacks aimed at the human keep at least 240 ms of dwell. The default is 1×; the tutorial forces Step.
- **Step** is a pace on the same scale, not a separate toggle: the AI waits after each move, the primary button reads "Next move", and the AI continues on that key (or `.`).
- **There is no "Instant".** Its real use, "never make me watch", is met by the setting **"Always skip to my decisions"** (off by default), which presses Skip for you at the start of every opponent turn and keeps every stop below.
- **Skip to my decision** (the primary button during AI turns, `S`): finishes the queued animations instantly **until the human owes any decision with a legal action other than pass**: a Block, a Counter (any counter in hand, or a [Counter] Event you can pay for), a Trigger, or an optional "you may" window. **Skip never takes a decision for you** (UX-R3): it stops at the decision, with the attack drawn and the decision panel tall. Skipped moves are still logged and marked "skipped". Every card that changed carries a ghost chip ("New", "+2000", "K.O.'d") for 2 s, and the decision panel opens with a recap: "Stopped: Kaido attacks your Leader (7000 vs 5000). Your decision. While you skipped: Kaido played Queen … and gave 2 DON!! to Kaido." Only if no decision is owed does Skip run to the end of the AI turn, with the same recap in your Main phase. M3 tests it: skip with a counter in hand always halts at the Block step (`flows.md` F21).
- **Reduced motion** sets move and damage times to 0 (instant placement with a 120 ms fade) and **doubles the dwells to 800 / 1,200 ms** (`tokens.css`). Turn length therefore changes by about +15%, and the opponent never becomes harder to follow because motion is reduced (principle 10).

**Unobserved.** We do not know how SeaKing paces its AI or what speed control it offers. The owner hands-on (PLAN §1 row 6) should note it, and the slice checkpoint should revisit this budget against it.

---

## 6. Adaptations

### 6.1 Rules the layout follows at any size

1. Card height comes from the vertical budget. If the Leader row (or the Character row) does not fit horizontally at that size, the layout steps through these modes, in order, until it fits:
   - shift the axis right by the minimum needed;
   - narrow the rail (320 → 280 → 264);
   - narrow the cost area (2.2 → 1.9 card widths);
   - stack Deck and Trash as half-height tiles;
   - switch the hand to peek mode;
   - **otherwise do not render the board** (§6.4).
2. Cards never go below 76 × 106.
3. The rail, the log and the decision panel exist at every supported size (playmat mode has no rail, §6.5).

### 6.2 Tablet landscape

Touch changes the input model more than the geometry:
- There is no hover. Long-press opens a pinned preview.
- Every button is at least 44 × 44, and the primary button is 48.
- Click-first selection works unchanged with taps.
- Drag works but starts only after 8 px of movement, and never conflicts with scrolling, because the board never scrolls.

| Viewport (Safari, landscape) | Card | Rail | Axis | Changes from desktop |
|---|---|---|---|---|
| 1180 × 740 (11" iPad) | 86 × 120 | 280 | x 483 (shifted 33 px right) | Rail 280. Preview dock 360 wide. Decision panel 264 high. |
| 1024 × 690 (10" iPad and smaller) | 80 × 112 | 264 | x 430 (shifted 50 px right) | Rail 264. Cost area 1.9w (152 px). **Deck and Trash stack** as half-height tiles (80 × 52 each): deck count, and the trash's top card cropped to its art. Hand: 8 cards before overlap. |
| 1366 × 1024 (13" iPad) | desktop rules | 320 | centre | Same as 1280, with more height. |

**Rail and "decision tall" on tablets** (UX-V2). At rail widths of 280 and 264 px the rail notice wraps to 3 lines (46 px), and the defence content is taller because the lanes wrap. So on tablets the tall panel rises **right under the rail notice**, and the log ticker and the coach strip are hidden while it is tall. The log stays one key away: `G` then `g` shows the log in the panel's place until Esc, and the coach's `C` still works.

| Viewport | Rail | Rail header + notice | Tall panel (top, height) | Header / body / footer | Defence body needed (measured) |
|---|---|---|---|---|---|
| 1180 × 740 | 280 | 44 + 46 | 90, 650 | 36–45 / 541–550 / 64 | 367–473 px (block … tie) |
| 1024 × 690 | 264 | 44 + 46 | 90, 600 | 36–45 / 491–500 / 64 | 403–473 px (stop … tie); Skip stop 426; Trigger 374; counter drill 464 |

The header is 45 px when the title wraps to two lines ("Defend your Leader · Kaido attacks"); it takes the height from the body. Every defence state fits with at least 18 px to spare (the tie at 1024 × 690: 473 of 491). *Measured* by re-rendering the wireframe states at each rail width and height (`.cache/wireframes/adapt.mjs`).

The full 1180 and 1024 rectangle sets are produced by the layout script, and M3 renders them from the same code. **M3's layout test asserts that no defence, Trigger, attack-confirm or Skip-stop body scrolls at 1280 × 600, 1024 × 690 and 1180 × 740**, as well as at the two design targets. Representative rows at 1024 × 690:
- My Leader slot: 374, 448, 112 × 112;
- My Character slots: x 134 to 614, y 328;
- My Deck: 668, 448, 80 × 52;
- My Trash: 668, 508, 80 × 52;
- My hand: 12, 570, 736 × 112;
- Decision panel: 760, 426, 264 × 264.

### 6.3 Short desktop windows (real 720p screens)

**Revision 3:** the playmat arrangement needs about 690 px of viewport height at 1280 wide for 76 px cards. Below that, the board uses revision 2's single Leader row (this section, unchanged), with the Life box in that row. A window resized across the line changes arrangement on the debounced resize, never mid-animation; both arrangements keep every zone's tab order and accessible names, so only the geometry differs. The full card face, the art window and text first apply in both.


A 1280 × 720 **screen** gives a browser viewport of only about 1280 × 600 once browser chrome is subtracted. Below a 650 px viewport height the layout switches to **compact height**:
- the hand **peeks**: 60% of each card shows, which keeps cost, power and Counter visible, because all hand badges sit in the top 60%;
- the hovered or focused card rises fully;
- gaps drop to 6 px, the strip to 28 and the midline to 36.

At 1280 × 600 this gives 77 × 108 cards, which is legible. The rail header offers **Fullscreen** (the Fullscreen API), and the first game on a short window suggests it once.

**The rail at 1280 × 600** (UX-V2). Rail header 0–44 and notice 44–76 as at 720. Normal state: log 76–304 (228: 32 header plus 8 rows), coach strip 304–352, decision panel 352–600 (36 / 148 / 64). **Decision tall:** the panel rises to y 76, right under the notice (76–600: 36 / **424** / 64), and the log ticker and coach strip are hidden while it is tall (`G` then `g` shows the log in its place until Esc). The 720 layout's stack (ticker 76 plus strip 48) would leave only 300 px, and three of the four defence states would scroll. *Measured* need at the 320 px rail: block 283, plan 309, stop 309, tie 345, Skip stop 362, counter drill 378, Trigger 293; all fit 424 with at least 46 px to spare. Coach tall at this height gives the coach 76–500 (424) and the decision header and footer 500–600.

### 6.4 Minimum supported viewport and the phone screens

The board needs a viewport of at least **968 × 590 CSS px**. That figure is computed from the 76 px card with every compaction applied. We test the floor at 1024 × 600. Below it, the board does not render.

**Phones: "The board needs a bigger screen".** PROMPT asks for a "rotate to play" screen on phones in portrait. But a phone in landscape is still below the floor: an iPhone 15 in landscape is about 852 × 393, where cards would come out about 46 px wide. Telling the player to rotate would promise a board the next screen cannot show, so on phones (in either orientation) a full-screen message replaces the board:
- our own line icon of a device beside a computer, about 96 px;
- the heading "The board needs a bigger screen";
- the line "Games are played on a tablet or computer";
- links to everything that works on a phone (Rules reference, Meta Explorer, Glossary, Card browser);
- only when a game in progress exists **on this device**: "Your game vs Kaido (turn 6) is saved on this device" and "Export to continue on a computer" (games are local-only, so the line never promises a game the phone does not have; UX-R50).

These reading pages are responsive. (Open question OQ-1, proposed decision PD-5.) No screen in the product is a "turn your device" gate (C14, UX-V7).

**Tablets in portrait** (C14). A portrait tablet (for example 820 × 1180) has the width of the 1024 layout's board column (about 760 px) and plenty of height, so a rotate gate there would be an orientation lock that WCAG 1.3.4 does not allow. Tablets in portrait get a **stacked variant**: the board at the 1024 × 690 geometry on top, and the rail (log, coach, decision panel at full width) below it. If M3 defers the stacked variant, the fallback is "Continue in portrait" with the board scaled to the width, never a gate. Phones are below the floor in both orientations because of size, not orientation, so 1.3.4 does not apply to them.

**Built 2026-12-07 (checked in iPad Safari in the iOS Simulator):** every iPad in landscape gets the board, in Safari and full screen (mini 1133 × 674 to Pro 13 1376 × 962). A window taller than it is wide no longer fails by growing its cards past its width: they shrink back to fit (`computeRows`), so a 13-inch iPad in portrait (1032 wide) gets the board with the hand below it. A touch tablet in portrait narrower than the floor (an 11-inch iPad is 834, a mini 744) gets the game page laid out 1024 wide and scaled to the screen by the browser (the viewport meta, set while a game is on screen, `useTabletFit` in `Game.tsx`): the whole board, smaller, never a gate. **The stacked variant, built 2026-12-08** (`computeStacked` in `layout.ts`; DECISIONS 2026-12-08): any window taller than it is wide, under 1600 px wide, where the playmat keeps 76 px cards with a rail of at least 500 px below it. The board takes the whole width and only the height its cards need; the rail below has the header and notice across the full width, then the log and coach on the left and the decision panel on the right (42% of the width, 320 to 440 px) at full height in every state, so "decision tall" changes nothing there and the preview dock keeps its place over the log. The trash viewer and the Why panel take the log's column, and the game menu opens upward from the rail header. The board clips the peeking hand at its bottom edge. Representative sizes: 1024 × 1375 (an 11-inch iPad, laid out 1024 wide): cards 94 × 131, board 862 high, rail 513; 1032 × 1290 (a 13-inch iPad in Safari): cards 84 × 117, board 782, rail 508.

### 6.5 Playmat mode (owner, 2026-12-22)

**Training is on the mat too** (owner, 2026-12-27; it replaces "games only" below for the tutorial, lessons, drills, deck lines and "Show me"). The lesson's guide stands beside or above the mat, in room taken from the window as a safe inset; the mat itself is the same as in a game. See DECISIONS 2026-12-27.

A game screen with no rail, first made for touch on an iPad (DECISIONS 2026-12-22 and 2026-12-23). It is for games: against the AI, hotseat and Watch. Lessons, study, drills, lines and Show me keep the rail. The coach is off. The switch "Playmat mode" is in Settings and in the game's ≡ menu; it is on until the player turns it off, on every device (owner, 2026-12-27). The geometry is `layoutOnMat` in `app/src/play/board/matLayout.ts`, and the mat's own parts are in `app/src/play/mat/`.

**Sideways.** The opponent has a strip, a thin cost row, the Leader row and Characters; then the midline; then your Characters, your Leader row and the hand, which peeks at 30%. Your cost area is at the left beside your Characters, with your DON!! deck and Life under it in the Leader row. That frees the bottom cost row, and every card grows. The opponent's side is mirrored: Life on the right, Deck and Trash on the left.

**Upright.** Five columns. Your side, from the midline: Characters; Life, Stage, Leader, Deck, Trash; a thin cost row with the DON!! deck; the whole hand. The opponent's side is mirrored. A rested card is drawn smaller, so that it fits its column.

| Window | Card, normal layout | Card on the mat | Rested card |
|---|---|---|---|
| 1180 × 820 | 83 | 104 × 145 | full size |
| 1194 × 834 | 84 | 107 × 149 | full size |
| 1366 × 1024 | 97 | 130 × 182 | full size |
| 1024 × 1473 | 94 | 167 × 233 | 84% |
| 1024 × 1366 | 94 | 153 × 214 | 91% |

These are without safe-area insets. With insets the cards are a little smaller, and End turn, Rewind and ≡ stay inside them.

**The plate** is on the midline: the turn and its phase, the last move, and End turn at the right. Rewind is at the right end of your Leader row sideways, and at the plate's left upright. A tap on the last move opens the log. To a screen reader that button is always "Open the event log", with the last move as its description. End turn is off, with its reason, while something else is being asked. While you aim an attack or give DON!!, its place has Cancel or Done. In the opponent's turn at Step pace it has Next move, and Rewind's place has Skip.

**The ≡ menu** (top left; beside Safari's own ✕ when an iPad is in full screen) has the event log, the Rewind list, Back to my last decision, Forward one move, the Table lines (which steps you do by hand), Keyboard shortcuts, Fullscreen, Settings, Concede, New game, Leave the game (Home), the AI's speed and Pause, the Playmat mode switch and the disclaimer. The Table lines, the speed and Pause are there only against the AI. A watched game has no Rewind, Forward or Concede lines. With the focus on ≡ a letter key does nothing, as on the side panel's.

**Press and hold** (450 ms) any face-up card to see its scan and words large over the dimmed mat. Letting go closes it. An Apple Pencil on the glass does the same; one that only hovers, and a mouse, have the preview instead. A face-down card shows nothing. Moving more than 8 px first (6 px with a pen) starts a drag instead.

**Prompts** have one of three places (`placeFor` in `mat/place.ts`):

| Place | What is asked there |
|---|---|
| Beside the card | Attack confirm; Block and Counter, beside the attacked card; an effect's choice or question, when its card is on the board |
| Center, over the midline and the opponent's side | Who goes first, the opening hand, modes and numbers, a choice with no card on the board, a hidden Life card in hotseat, the result |
| Sheet from the bottom edge | Looked-at cards (a search, a trash) and a revealed Life card |

A prompt never covers the card it is about, and keeps off the plate's buttons and the cards that can be tapped where there is room. A sheet can be put away to see the board. A staged Counter card shows by its "+1000 ✓" mark and does not rise. Escape closes one thing at a time.

**Watch** has its panel as a drawer over the opponent's side, opened by "Reasons" or the last move. The plate has Next move, Play and Pause.

**When it does not fit.** Where cards would be under 76 px, the normal layout stays and the menu says "Playmat mode needs a bigger window". Sideways windows about 630 to 648 px high can get cards up to 7 px smaller than the normal layout's.

**Not checked on a real iPad yet:** the safe areas, the default and the touch behavior.

---

## 7. Performance notes that bind the layout

- **No layout shift when art arrives.** Every card box has fixed dimensions from the layout, and the face renders its text frame first (`card-face-study.md`). The image only fills the art window.
- **Image size.** Images are requested at the slot size where the source allows. optcgapi serves only 600 × 838, so the browser downscales; the service worker caches it (ARCH §5).
- **Animation.** Animations use only `transform` and `opacity`, so moves, rotations and the hand rise are compositor-only. The attack arrow is one SVG path per battle. The 60 fps budget (PROMPT Performance) is checked by the M10 frame measurement on the board at both targets, as main-thread frame cadence at 4x CPU on a software compositor, with the compositor's partial and dropped frames reported beside it (`docs/benchmarks.md`).
- **Fixed geometry.** The layout is recomputed only on resize (debounced 100 ms), never per frame.

---

## Open questions

- **OQ-1. Phone landscape.** PROMPT gives phone portrait a "rotate to play" screen, but a phone in landscape (about 850 × 390) is below the board's minimum (968 × 590) at legible card sizes. Should v1 tell phone users the board needs a bigger screen (PD-5)? Or does the owner want a separate phone-landscape layout, for example Leader and Characters in one row, Life and DON!! as counters, and the hand as a drawer? That would be new scope, and its cards would still be about 60 px wide. *Current best answer:* tell the truth on phones; no phone board in v1.
- ~~**OQ-2. Opponent orientation.**~~ **Resolved 2026-11-28:** the owner chose the playmat arrangement with the opponent "mirrored as today" (PD-2 stands; DECISIONS 2026-11-28).
- **OQ-3. End Turn without a confirm.** The proposal relies on the live sub-label ("2 can attack · 3 DON!! unused") plus Rewind. In a mode without Rewind (a future ranked-like mode), should ending the turn with unused attackers need a confirm? *Current best answer:* there is no such mode in v1; revisit if one is added.
- **OQ-4. Pacing against the baseline.** The 400 / 600 ms dwells and the 8 s target are reasoned from first principles, and a Warlord turn runs about 1.2 s over (§5.2). SeaKing's pacing is **unobserved**. The owner times a clickable prototype at 1× in the first owner session, and the slice checkpoint compares it with the owner's own hands-on notes.
- **OQ-6. The board's disclaimer form** (C15). *Decided* (PROMPT "make decisions yourself"; OQ-6 is not a DEVINE item): the visible two-line rail notice (§3.1), whose accessible name is the full disclaimer, is the board's footer equivalent. The `DECISIONS.md` entry is to be recorded with this revision; the owner may still change the form.
- **OQ-5. Turn counter wording.** "Turn 5" counts game turns, as the CR does. Some players count "my turn 3". The proposal shows game turns, with "(your 3rd turn)" on hover. Is that the owner's mental model?

## Proposed decisions

**PD-1. Two columns: a fixed board and a fixed rail.** *Overridden in playmat mode, see DECISIONS 2026-12-22 (§6.5); it stands for the normal layout.* *Context:* at 1280 × 720, height is the scarce dimension and width is spare. The log must always be visible, the coach must be a collapsible side panel, and the battle maths must be on screen during battles. *Decision:* the board takes the left column and sizes its cards from height. A right rail (320 px at 1280, 400 at 1920) stacks the log, the coach and the decision panel, and the battle panel lives inside the decision panel. Opening the coach takes height from the log and never reflows the board. *Alternatives rejected:*
- the coach as a second column that squeezes the board: at 1280 the Leader row would drop below the minimum card size;
- a battle panel floating over the centre of the board: it covers the cards it describes;
- a log drawer: it fails "always visible".

**PD-2. The opponent mirrored vertically, with zones in the same columns as yours.** *Context:* principle 1 needs Life, DON!! and deck counts compared at a glance, and the brief says the opponent is mirrored at the top. *Decision:* the opponent's rows are reflected across the midline, their Characters face yours, their Leader row is at the top, and each zone sits in the same column as yours. Their cards render upright. *Alternatives rejected:*
- a 180° rotation like a real table: it puts their Life opposite yours across the board and needs upside-down art or inconsistent positions;
- a full copy of your layout, with Characters at the top edge: it puts Leaders next to each other across the midline and Characters far apart, which breaks the attack geometry.

*Confirmed 2026-11-28* by the owner, together with PD-7.

**PD-7. The playmat arrangement (M11, owner's decision).** *Context:* the owner, a paper player, asked for the board to use the real playmat's zones: the Character area nearest the middle, Life at the left, the Leader in the centre with the Stage beside it, the Deck and Trash at the right, and the DON!! deck and cost area along the player's own edge; drawn in our own style, with the opponent mirrored. *Decision:* §1 and §3.1–§3.2 as revised: a Life column, a Leader row of Leader, Stage and Deck, and a short cost row along each edge with the DON!! deck and Trash at its ends; the hand peeks at 1280×720; windows too short for 76 px cards keep revision 2's rows (§6.3). Checked against the playsheet (§3.15). *Alternatives rejected:*
- keeping revision 2's single Leader row (the owner's decision reverses it);
- full-height cost rows (cards would fall to about 60 px wide at 1280×720, under the 76 px floor);
- a full hand at 1280×720 (75 × 104 cards, under the floor), so the hand peeks there, as revision 2 already did below 650 px;
- the opponent's DON!! deck and Trash at full size (their side has no hand band to reach into; full size would cost another 5% of card size on both sides).

**PD-8. Clean cards, the detail view and drag (M11, owner's decisions on the comps, 2026-11-28).** *Context:* shown comp 1 (full scans with plates only where a value changed), the owner asked for nothing over the cards at all ("I want the full cards. I don't want text laid over top. Text on cards should be handled as a hover or clickable overlay"), then for the hand to peek and slide up, a detail view on click, and drag and drop to the allowed spots, and approved the interaction prototype (`docs/design/wireframes/24-interactions.html`). *Decision:* §2.6 (tags beside the card), §3.5 (peeking hand at every size), §3.12 (the detail view, which carries the action menu) and §4.3 (drag). *Alternatives rejected:*
- plates only for changed values (comp 1): still text on the card;
- a tag strip under every row: it costs card height at every size, where a gutter beside each slot costs only spare width;
- keeping the click on an attacker as "enter targeting": then some cards open the detail view and others do not; the drag is the fast path instead;
- a separate zoom key: the detail view is the zoom.

**PD-9. Drag moves your cards on your side; every other action is select, card button, target, Confirm (owner, 2026-11-30).** *Context:* working through the tutorial, the owner could not tell which moves were drags and which were clicks, and was told to trash a card he could not drag to the trash. Drag was an accelerator over a click-first model (PD-3), the prompts only said "click", and a card's actions sat in the detail view and again in the panel. *Decision:* §4.1's two rules; the action bar on the card (§4.2) leads, the detail view shows the card only, and the panel keeps a matching list for the keyboard, screen readers and choices with no card of yours to attach to. An attack may start from the Attack button or from a line drawn from the card; both end at Confirm on the card. Counter will be tap-to-stage with one confirm on the attacked card. Built attack first for the owner to try. *This reverses:* PD-3's "click is primary", and PD-8's detail view carrying the action menu (its "a click always opens the detail view" too). *Alternatives rejected:*
- drag as the default for everything (the first plan): the player still has to learn which moves can be dragged;
- dropping an attack line commits the attack: the owner kept the confirm;
- touch drag in the same change: it needs its own press-and-hold design (BACKLOG §17).

**PD-3. Click-to-select is primary; drag is an accelerator; every move has a keyboard path.** *Context:* PROMPT defaults to both, with click primary. Touch, keyboard and confirm steps all favour click. *Decision:* a single-source selection model with an action popover, where attack is the default action of an attacker. A click on a lit target goes straight to confirm. Drags produce exactly the same states and never bypass a confirm. DON!! giving has a persistent DON!! mode for speed and a stepper for precision. *Alternatives rejected:*
- drag as primary: imprecise on trackpads and touch, and no keyboard analogue;
- a modal action menu for every click: it adds a step to the most common move, the attack.

**PD-4. AI turns are paced as highlight, move and dwell (760 ms per play, 600 ms holds on attacks and results at 1×), with thinking shown only when it is real.** *Context:* UX-5 requires an AI turn of 8 s or less at 1× and a design for perceived time. *Decision:* the per-segment budget in §5.2 (typical Pirate turn about 7.5 s), with the worker planning while the forced phases animate, up-front dwell compression for long turns (never on attacks or results), one speed control (Step, 0.5× to 4×), and "Skip to my decision", which stops at every decision the human owes and recaps what it skipped. Reduced motion keeps or lengthens the dwell instead of removing it. *Alternatives rejected:*
- a fixed per-move delay with no thinking state: it hides real waits;
- an instant AI with only a log: it fails principle 4;
- a "thinking" spinner on every move: it flickers and teaches the user to ignore it.

**PD-5. Phones get an honest screen; portrait tablets get a stacked board.** *Context:* the board needs at least 968 × 590 at legible card size, and phones are below that in either orientation. *Decision:* a phone gets "The board needs a bigger screen" with links to the reading features, and the saved-game line only when a game exists on that device. A tablet in portrait gets the stacked variant (§6.4), not a rotate gate (WCAG 1.3.4; C14). `accessibility.md` PD-5 says the same. *Alternatives rejected:*
- "rotate to play" on every portrait phone: it promises a board that then cannot render;
- a scaled-down board on phones: about 46 px cards breaks principles 1 and 6.

**PD-6. The minimum legible board card is 76 × 106, and below it the layout changes mode instead of shrinking.** *Context:* printed text is unreadable at board size, so legibility depends on our overlays. A rendered mock-up showed that five-digit power and the cost disc collide below about 76 px. *Decision:* 76 × 106 is the floor. The layout reaches its compact modes (§6.1) before it gets there, and the board does not render below the supported viewport. *Alternatives rejected:*
- abbreviating power ("10k"): it costs precision in battle maths, the thing the product teaches;
- dropping the cost badge on the board: it hides a value that many removal effects key on ("cost 3 or less").
