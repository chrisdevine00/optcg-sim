# Accessibility plan

**As of:** 2026-10-28 (Phase 4, revision 2: review-1 fixes)
**Target:** WCAG 2.2 level AA for the whole product, plus PROMPT.md's "a full game vs AI is playable with keyboard alone".
**Inputs:** `PROMPT.md` (Done when, Phase 4, Accessibility, Learning layer); `docs/plan-review-1.md` (UX-2, UX-8, UX-9); `docs/PLAN.md` §2, §3, §5; `docs/ARCHITECTURE.md` §2.3, §2.7, §2.8, §5; `docs/research/rules-digest.md` §D–K; `docs/research/effect-dsl.md` §4.11, E-D4; `docs/content/curriculum.md` (untimed exit criteria).
**Companions written in parallel:** `board.md` (geometry), `flows.md` (interaction scripts, confirm vs undo), `visual-system.md` (tokens), `learning-ui.md` (coach, review). Where this file and one of those disagree on **keyboard, focus, announcements or timing**, this file wins and the other is corrected. Where they disagree on **geometry or visual styling**, they win and this file's tables are updated to match. §14 lists what each one must carry over.

## 1. The model in one paragraph

The board is a DOM (not canvas) composite widget. It has one tab stop per zone, and the zones are in reading order. Arrow keys move within a zone. Enter opens a menu of the focused card's legal actions, built only from `view.decision.actions`. Every multi-step action (attack, give N DON!!, pick several cards, order effects, defend) runs as a named **mode** with its own instructions in the decision panel (`board.md` §3.9). Escape always backs out one level, and nothing reaches the engine until the mode's single commit. Single-letter shortcuts work only while focus is inside the board, and can be switched off. Screen-reader output comes from one announcer that consumes **projected** events grouped by `intentId`, so there is one sentence per player move. AI turns are paced, pausable and summarised. Nothing in the product is timed unless the player switches on timed drills.

## 2. Ground rules

1. **DOM rendering.** Cards, zones and badges are DOM or inline SVG elements with accessible names. The board is never a `<canvas>` or WebGL surface, because those cannot expose names, states or focus. Animation uses CSS transforms on DOM nodes (60 fps budget, ARCHITECTURE §5).
2. **No rules in the accessibility layer.** Action menus, target lists, pick validity, counter staging previews and "why not" text come from the engine API (`view.decision.actions`, `whyNot`, `preview`). The session store may run `reduce` on a scratch copy to validate a staged set (§3.8). Components never compute legality.
3. **Keyboard parity.** Every pointer action has a keyboard path, and every drag has a click path (WCAG 2.5.7). Every keyboard command has a visible control somewhere, so nothing exists only as a shortcut.
4. **Announcements come from views.** The announcer reads projected events and the player's view, never raw state, so the accessibility layer cannot leak hidden information (ARCHITECTURE §2.7). A test enforces this (§11.1).
5. **No time pressure.** The game waits for the human indefinitely at every decision. There are no turn timers, auto-pass timers, or toasts that vanish before they can be read (§8).

## 3. Keyboard interaction spec (play)

### 3.1 Board structure and reading order

The board element has `role="application"`, `aria-roledescription="game board"`, and the label "Game board, turn N, your Main Phase" (updated per phase). Inside it, each zone is a `role="group"` with a name. Each card is a focusable element with `aria-haspopup="menu"`. Focus uses a **roving tabindex**: one tab stop per zone, and the zone remembers its last-focused card.

Why `role="application"`: NVDA and JAWS in browse mode take arrow keys and single letters for their own navigation. Inside an application region they switch to focus mode and pass keys through, so the board's arrows and shortcuts work. Long-form reading (card text, coach explanations, the game log, review) lives **outside** the application region in normal document semantics, where browse mode works. The risk and its fallback are in §12, R1.

**Tab order** follows `board.md`'s geometry (its §1 owns the arrangement: the opponent mirrored vertically at the top, the midline band, your rows, your hand, and the rail on the right). One tab stop per zone; arrow keys move within a zone (roving tabindex). The order is:

| # | Tab stop | Inner items (arrow keys) |
| --- | --- | --- |
| 0 | **Skip link "Skip to decision"** (the first focusable element; visible on focus) | Enter moves focus to the decision panel's first choice |
| 1 | Opponent identity and hand | Two items: "Opponent: Kaido, Pirate AI" (with "Thinking" when it is); "Opponent's hand, 6 cards; 1 known: Kaido". Known cards come from `view.known` |
| 2 | Opponent's Leader row | DON!! deck ("Opponent's DON!! deck, 2"), cost area ("1 active DON!!", "6 rested DON!!"), Life ("3 Life, face down", plus one item per face-up Life card, CR 3-10-2-1), Leader, Stage (or "empty"), Deck, Trash (Enter opens the trash viewer), in that left-to-right order |
| 3 | Opponent's Characters | 0–5 cards in slot order, or "empty" |
| 4 | Midline band | Turn and phase ("Turn 8, opponent's turn, Main phase"), opponent activity, the pending-effects chip (Enter shows the queue) |
| 5 | Your Characters | 0–5 cards |
| 6 | Your Leader row | DON!! deck, cost area ("2 active DON!!", "3 rested DON!!"), Life, Leader, Stage, Deck, Trash, as 2 |
| 7 | Your hand | Cards in your chosen order |
| 8 | **Decision panel** (outside the board's application region) | Its header `?`, the body's choices in reading order, then the footer: Rewind, then the primary. Normal Tab within it |
| 9 | Coach (`<aside>`, outside the board) | Normal tab order: the strip's buttons, then the open section's content |
| 10 | Game log (`role="log"`, outside the board) | Normal document; each row is one 24 px button with its "Why?" chip (§5) |
| 11 | Rail header and rail notice | Game menu, Rules, Settings, Fullscreen, the turn chip, then the notice's ⓘ (its name is the full disclaimer) |

**Why the decision panel comes straight after the hand.** `board.md` §1 lists the rail top to bottom (log, coach, decision), but the decision panel is where almost every keyboard turn ends (End turn, Confirm attack, Counter). Putting it right after the hand makes End turn about 11 Tabs from the top of the page, or 2 with the skip link and `P`. WCAG 2.4.3 asks for a meaningful order, not the visual one; `board.md` §1 records the departure.

The rule: if `board.md` moves a zone, this table is updated in the same commit. A Playwright test asserts the DOM tab sequence against this table at both resolutions, and the wireframes implement it (`wireframes/wf.js`).

Empty zones stay tab stops so that the order never shifts. A zone with nothing to act on is still announced ("Your Stage, empty").

### 3.2 Modes

Every keystroke is interpreted in the current **mode**. The decision panel always shows the mode's name, what is being decided, and its keys, and the mode's name is announced on entry.

| Mode | Entered by | Arrows / Tab | Enter / Space | Escape |
| --- | --- | --- | --- | --- |
| **Explore** (default) | always, between decisions | move between zones and cards | open the action menu | close an open popup; otherwise nothing |
| **Menu** | Enter on a card | Up/Down through actions | choose | back to Explore, focus on the card |
| **Target** | an action that needs one target (attack, single-target effect) | cycle **legal targets only**, in reading order | choose the target, then Confirm | back to the previous step |
| **Count** | give N DON!!, or any DON!! pick by location class | Up/Down change the count; Tab moves between rows | commit | cancel with nothing sent |
| **Pick** | a `choose` decision with max > 1 | move between candidates | Space toggles; Enter commits when valid | clear the selection; a second Escape returns to the decision |
| **Order** | an `order` decision | move between items | Space grabs or drops; Enter commits | drop the grabbed item back; a second Escape restores the suggested order |
| **Defend** | the human owes a `block`, `counter` or `trigger` decision | move between Blockers, hand cards and the Counter lane | Space stages or unstages; Enter commits only a working counter or a block (§3.10) | clear staging (never "take the hit") |
| **Dialog** | inspector, trash list, rewind list, shortcut sheet, confirms | per dialog | per dialog | close and return focus to the invoking element |

Escape never commits anything. In particular, Escape in Defend mode clears staging, and it does not mean "take the hit".

When an engine decision arrives that the human owes (`block`, `counter`, `trigger`, `choose`, `order`, `optional`, `mulligan`, `chooseFirst`), focus moves to the decision panel or the mode's first item, and the prompt is read as the focused element's name. This is the default; the setting "Move focus to new decisions" can switch it off (§9.3).

### 3.3 Moving between zones and within a zone

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Next or previous zone (table in §3.1). Leaving your hand goes to the decision panel. |
| Left / Right | Previous or next card in the zone. It stops at the ends and does not wrap, so the edge is unambiguous. |
| Home / End | First or last card in the zone. |
| Up / Down | The zone visually above or below. The card in the closest column gets focus. This is a sighted-user accelerator; Tab is the canonical order. |
| `G`, then a letter | **Go to.** A small popover lists the letters and waits with no timeout until the next key or Escape. Lowercase means yours; Shift means the opponent's. `h` hand, `c` Characters, `m` midline band, `p` decision panel, `b` battle panel (the decision panel, where the battle is shown), `g` game log. The letters for the Leader row's other items, `l` Leader, `s` Stage, `d` DON!! (cost area), `n` DON!! deck, `k` deck, `t` trash and `f` Life, all go to your **Leader row**, the zone of the Tab order (§3.1), on its first item; Left and Right then reach the item (the row's order is DON!! deck, active DON!!, rested DON!!, Life, Leader, Stage, deck, trash). The same letters in capitals go to the opponent's row, `C` to their Characters and `H` to their name. The coach has no go-to letter: `C` opens it and `H`, `L`, `W` ask it (M7-V3, settled in M7 WP7). |
| `P` | Jump to the current decision: focus goes to the decision panel's heading, which is read, and Tab then reaches its choices (so `P` then Enter never commits or rewinds by accident; UX-V6). Works from page load and from the skip link. |
| `Q` | Speak a status summary (§9.2). `Shift+Q` speaks both boards in full. |

### 3.4 Selecting a card and opening its legal actions

1. Focus a card. Its name and state are read (§9.1).
2. Enter, Space, Shift+F10 or the Menu key opens the **action menu** (`role="menu"`), placed beside the card and never over it (§4.2).
3. The menu lists only legal actions for that card, from `view.decision.actions`, grouped and worded as player moves. Each item names its cost and its result:
   - hand card: "Play Zoro: rest 3 DON!!" or "Activate [Main]: …";
   - your Character or Leader: "Attack…", "Give DON!!…", "Activate: Main – <short ability name>";
   - any card: "Inspect" (always present) and "Why can't I…" (present when `whyNot` has an answer for a common intent such as attack or play).
4. If no action is legal, the menu shows one line from `whyNot`, for example "Can't attack: played this turn (CR 3-7-4)", plus Inspect.
5. Choosing an item that needs nothing more performs it, unless `flows.md` makes it confirmable. Choosing an item that needs more enters Target, Count or Pick mode.

The direct keys `A` (attack), `+` or `=` (give DON!!) and `I` (inspect) skip the menu for the focused card. If the action is not legal, the key does nothing visible except announce the `whyNot` reason once ("Zoro can't attack: it was played this turn"). It never shows an error dialog.

### 3.5 Choosing attack targets

1. On your attacker, press `A` (or choose "Attack…"). Target mode starts: "Choose a target for Zoro's attack. 2 targets: opponent's Leader, rested Kid. Arrows to move, Enter to choose, Escape to cancel."
2. Arrow keys and Tab cycle **only** legal targets, in reading order. The opponent's Leader is first. Illegal cards are skipped, so an active Character is never focusable as a target (CR 7-1-1-2).
3. Enter chooses the target and opens the attack confirm in the battle panel. The confirm shows the `preview` numbers as text: "Zoro 7000 attacks Leader 5000. Attacker is ahead by 2000; opponent needs 3000 Counter to survive." **When the confirm opens, focus moves to the "Confirm attack" button, and that text is the button's accessible description** (L-SR1, round 2), so it is spoken on focus and Enter is a native button press in browse and focus mode. Enter confirms; Escape goes back to target choice and returns focus to the target.
4. Whether the confirm appears is a `flows.md` decision (confirm vs undo, plus a setting). The keyboard path is the same either way: the confirm is a focused button, so pressing Enter twice is the fast path.

### 3.6 Giving N DON!! by keyboard

Giving DON!! is one engine action per DON!!, grouped by `intentId` into one move (ARCHITECTURE §2.3). The UI collects the count first and then sends N actions.

1. On your Leader or Character, press `+` (or choose "Give DON!!…"). Count mode opens as a small dialog anchored beside the card: "Give DON!! to Zoro. 1 of 6 active DON!!. Zoro: 5000 → 6000 this turn."
2. Up/Down, or `+`/`-`, change the count. Digits 1–9 set it directly. The maximum is the number of active DON!! in your cost area that the engine offers; at the maximum, Up announces "6, maximum".
3. Each change updates the preview line and announces it politely, with only the numbers ("3: Zoro 8000").
4. Enter commits. The store sends N `give` actions with one `intentId`, and the announcer says one sentence: "Gave 3 DON!! to Zoro. Zoro 8000."
5. Escape cancels; nothing is sent.

Starting from the DON!! side works too. Focus "6 active DON!!" in your cost area, press Enter, choose "Give to…", then pick the card in Target mode, and Count mode follows.

### 3.7 DON!! picks by location class (costs and effects)

DON!! −X costs, "rest N DON!!" and "return DON!!" choices are `choose` decisions over **location classes with counts** (`effect-dsl.md` E-D4). The UI renders one Count dialog with one row per class:

```
Return 2 DON!! to your DON!! deck (DON!! −2).        0 of 2 chosen
  Cost area, active      [ 0 ]  of 4
  Cost area, rested      [ 0 ]  of 1
  Given to Zoro          [ 0 ]  of 2   (Zoro loses 1000 per DON!! this turn)
  Given to Leader        [ 0 ]  of 1
                                     [ Confirm ]  (disabled until 2 of 2)
```

- Each row is a `spinbutton`. Tab moves between rows; Up/Down change the row's count.
- The header is a status line ("1 of 2 chosen"), announced politely on change.
- Completability lookahead comes from the engine. If a row cannot go higher, its increment is disabled and announced ("maximum for this cost"). The store checks validity by applying the picks in canonical class order to a scratch state (§3.8).
- Enter on Confirm commits. The store sends picks in canonical order, then `done`.

### 3.8 Multi-select picks with one commit

Applies to `choose` decisions with `max > 1` (for example "K.O. up to 2", "add up to 1 from the top 5", or a "total cost of 4 or less" search).

1. The candidates appear in place if they are on the board, or in a **Reveal tray** (a non-modal dialog docked over the log, with a scrim over the rail only, like the trash viewer; review-1 C2) if they come from a hidden zone ("Look at the top 5 cards of your deck"). The count, constraint and commit stay in the decision panel. Only the chooser's view shows looked-at cards (ARCHITECTURE §2.7).
2. The candidate list is a `listbox` with `aria-multiselectable="true"`. Arrows move; Space toggles; each option reads "Kaido, cost 10, not selected".
3. A status line keeps a running count and the constraint: "2 selected of up to 3. Total cost 3 of 4." Changes are announced politely.
4. A candidate that cannot join the current selection is marked unavailable, with a reason from the engine ("would exceed total cost 4"). The rule for validity: the store sorts the selection into canonical order, applies each `pick` to a scratch copy of state with `reduce`, and checks that every step and the following `done` (or a further pick, if below min) appear in that step's `legalActions`. No component computes legality. If this proves too slow in M3, the fallback is an engine helper with the same contract (proposed decision PD-3, §13).
5. Enter (or the Commit button) commits when the selection is valid. "Up to" allows committing with 0 (CR 8-4-4-1); the button then reads "Choose none".
6. Escape clears the selection. A second Escape returns focus to the prompt, without committing.

### 3.9 Ordering effects and cards

Applies to `order` decisions: simultaneous triggers, replacements, cards going to the bottom of the deck (CR 3-1-7, 8-6).

**As built (M3, DECISIONS 2026-11-05):** simultaneous effect triggers are answered as "choose what resolves first", one button per option, each naming its source and where it stands; the grab, move and drop control below is not built for them. It remains the design for ordering a set of cards (deck bottom), if one is ever needed.

1. The items appear as an ordered `listbox` in the suggested (canonical) order: "1 of 3: Zoro [On Play], draw 1".
2. Arrows move focus. Space **grabs** the focused item ("grabbed Zoro [On Play], position 1 of 3"). Up/Down then move it, announcing "moved to position 2 of 3". Space drops it. `Alt+Up`/`Alt+Down` move the focused item in one step without grabbing.
3. A "Use suggested order" button resets the list.
4. Enter commits. Escape while an item is grabbed returns it to where it was before the grab.
5. When the auto-skip setting (ARCHITECTURE §2.3) resolves an `order` decision to canonical order, the announcer says so: "Effects resolved in the suggested order."

### 3.10 Defending: Blocker, Counter staging and commit, Trigger

The engine runs Block Step, then Counter Step, as two decisions (CR 7-1-2, 7-1-3), and [On Block] effects resolve between them. The UI shows both in one **defence planner** in the decision panel, which goes tall for the whole defence (`board.md` §3.9) so the planner never scrolls. It commits them in that order.

**Arrival.** Focus moves to the defence planner. Its heading is read: "Opponent's Kaido, 9000, attacks your Leader, 5000. You need 5000 more to survive. Block or counter." Battle numbers come from `preview`.

**Block step.**
1. Tab or arrows move through the eligible Blockers (active, with [Blocker], not the card being attacked; CR 10-1-4-1) and the button "Don't block". Each Blocker reads its `preview`: "Block with Jinbe, 6000: Jinbe would be K.O.'d unless you add 4000."
2. While choosing, the panel lists your hand's Counter values as text, so the player can plan the blocker and the counters together.
3. Enter on a Blocker or on "Don't block" commits the block decision. Only one Blocker per battle, so the choice is a single pick.
4. If there are no eligible Blockers and auto-skip is on, nothing is asked, and the announcer says "No Blockers available."

**Counter step (staging).**
1. Focus moves to your hand, filtered to the playable counters: Character cards with a Counter value, and [Counter] Events whose cost you can pay. Other hand cards are present but marked "not usable now".
2. Space **stages** or unstages the focused card. Staged cards rise in the hand with a "+2000 ✓" tag inside the card and are listed, numbered in staging order, in the Counter lane, and the battle line updates: "Staged +3000. Leader 8000 vs 9000: still loses; 2000 more needed." Ties go to the attacker (CR 7-1-4-1), so "needed" always means enough to go strictly above the attacker, and a tie says so: "Tied: the attacker wins ties."
3. Each staged Character Counter targets the defending card by default (the attacked card, or the Blocker). To change it: focus the item in the Counter lane, press Enter, and choose "Change target…" (any of your Leader or Characters; CR 7-1-3-1-1).
4. Staged [Counter] Events show "+? (resolves on commit)" when their effect needs choices; otherwise they use `preview`. The store validates the whole staged set, including DON!! for event costs, with the scratch-`reduce` rule from §3.8. An item that would make the set unpayable cannot be staged, and the engine's reason is announced.
5. **Two commit buttons, always** (review-1 C17, UX-R2). The footer's primary and secondary are chosen by the staging state, and their wording matches `board.md` §3.9 and `flows.md` F6:

   | Staging state | Primary (right) | Secondary (left) | Enter |
   | --- | --- | --- | --- |
   | Nothing staged | "Take the hit · Life 3 → 2" | "Counter", disabled: "Stage a lit hand card" | No dedicated key |
   | Staged, not enough (including a tie) | "Take the hit · Life 3 → 2" (staging discarded) | "Play anyway · still hits", warning style | No dedicated key |
   | Staged, enough | "Counter +3000" (sub-label "survive · 8000 vs 7000"; card names stay in the Counter lane) | "Take the hit · Life 3 → 2" | Commits the primary |
   | Blocker chosen | "Block with Gloriosa" | "No block" | Commits the primary |

   "Counter +N" sends the staged actions in staging order, then `done`; any choices an Event needs are asked as they resolve. "Take the hit" sends `done` with nothing staged. **Enter never commits a counter that the preview shows as useless**, and "Take the hit" has no single key: it is reached by Tab or focus, then Enter. `T` is **not** bound to it, because a single-key irreversible action is too easy to press by accident.
6. Escape clears staging. "Clear" is also a button in the Counter lane.

**Trigger.** "Life card: Gum-Gum Red Hawk has [Trigger]: <trigger text>. Activate the Trigger, or add it to hand." There are two equal buttons, arrows move between them, and focus starts on "Activate Trigger". No letter keys (H is Hint). If the card has no [Trigger] or it is unscripted, the card goes to hand, and the announcer says "Added 1 Life card to hand", naming the card for its owner only.

### 3.11 Other decisions

- **Choose first or second / mulligan:** a dialog with two buttons. For the mulligan, your hand is a readable list above the buttons (arrows, `I` to inspect).
- **Optional ("you may")**: Yes/No buttons. The text names the cost, if any.
- **End turn:** `E`, or the End turn button in the decision panel. Whether a confirm appears (for example "You have 3 active DON!! and 2 Characters that can attack") is a `flows.md` decision. With a confirm, the key path is `E`, then Enter.

### 3.12 Rewind, hint, coach panel, lethal, battle maths

| Key | Action | Notes |
| --- | --- | --- |
| `U` | Rewind one player move (by `intentId`) | Practice modes only. Announces "Rewound: gave 3 DON!! to Zoro. Your Main Phase, turn 5." Rewind is deterministic, RNG included (DECISIONS 2026-10-28). |
| `Shift+U` | Back to my last decision | |
| `R` | Open the rewind list | A dialog with a `listbox` of moves, newest first ("Turn 5, you: gave 3 DON!! to Zoro"). Enter restores to before the focused move, after a confirm. |
| `Ctrl+Z` / `Cmd+Z` | Alias for `U` where the browser lets the page receive it | Safari may treat Cmd+Z as "Undo Close Tab" when no field is focused; `U` is the dependable key. To be verified in M3. |
| `H` | Hint | Asks for a hint and opens the coach on its Hint section if it is closed; focus moves to the hint region (DECISIONS L-11: the keys that ask for a result, H, W and the tier-3 line of L, send focus to it). The result arrives asynchronously from the coach's own worker and appears in that region, which is a polite live status: "Hint: thinking.", then "Hint ready: attack the Leader with Zoro first. 5 steps. Step 1: …". Inside the line, Down and Up move between steps, Enter shows the step on the board, Shift+Enter on step 1 lines it up in the decision panel (the player still commits: Enter on "Do it"). Esc stops a thinking hint or clears a finished one. On a defence the hint shows in the decision panel and its button is "Stage this". Not offered in hotseat. |
| `W` | Why did the opponent do that | Same pattern as `H`, for the last AI move. |
| `L` | Lethal check, tiered (ARCHITECTURE §4.4) | First press: "Lethal: yes" / "no" / "unknown, search incomplete". Second press: the number of hits. Third press: the full line. Each tier is text in the coach panel and is announced politely. Focus stays where it is on tiers 1 and 2, so `L` can be pressed again (under NVDA, `L` inside the coach is "next list"; L-SR16); it moves to the line only at tier 3 (and again on any `L` past it). |
| `M` | Focus the battle panel and DON!! maths | During a battle. During the attack confirm, focus goes to "Confirm attack", whose accessible description reads attacker power, defender power, the gap, and the counters needed. In any other battle state it focuses the panel heading, which reads the attack and the maths. (Round 2 of the L pass: "Enter on the heading" is not a commit; NVDA's Enter on a heading did not confirm in Chrome or Firefox.) |
| `C` | Toggle the coach panel (focus does not move: learning-ui §2.1 wins, decided 2026-11-05, L-11) | The panel is an `<aside aria-label="Coach">` in normal document flow: browse mode works there, and Tab order is header, Hint, Why, Lethal, toggles, then content. Focus stays where it was; only W, H and the tier-3 line of L, which ask for a result worth reading, send focus to it. A polite "Coach open." or "Coach closed." says what `C` did (L-SR22). |
| Review timeline (M8) | While the timeline has focus: `Left` / `Right` between turns, `Up` / `Down` between your row and the opponent's notable moves, `Home` / `End` to the first and last turn, `Enter` / `Space` chooses the cell. `N` / `Shift+N` anywhere on the Overview chooses the next or previous flag and says "Flag 2 of 5 selected" (polite). Esc in Study returns to the Overview with focus on the flag list. |

The coach never takes focus on its own. Detector lights and the tempo meter change silently, unless the player has switched on "Announce coach alerts". This follows "the coach never interrupts unless asked" (PROMPT.md).

### 3.13 AI turn playback

| Key | Action |
| --- | --- |
| `K` | Pause or resume AI playback (the YouTube convention). WCAG 2.2.2 requires a way to pause auto-updating content. |
| `.` | While paused or at Step pace: advance one AI move. |
| `[` / `]` | Slower / faster through one scale: **Step · 0.5× · 1× · 2× · 4×** (Step waits for `.` after each move). The same control is in the decision panel during AI turns and in Settings. |
| `S` | Skip to my decision (the decision panel's primary during AI turns). It stops at every decision you owe that has a legal action other than pass (Block, Counter, Trigger, optional windows); it never decides for you. |

There is no "Instant" speed: it would remove the dwell on attacks aimed at the player. The setting "Always skip to my decisions" serves "never make me watch" and keeps every stop.

Pace never limits the human. The engine is waiting for the AI, not for the player, and the player's own decisions have no clock.

### 3.14 The shortcut set and the shortcut sheet

Board scope (focus inside the board's application region; no dialog or menu open):

| Key | Command | Key | Command |
| --- | --- | --- | --- |
| `?` | Shortcut sheet | `H` | Hint |
| `P` | Current decision | `W` | Why did they do that |
| `G` + letter | Go to zone | `L` | Lethal check (tiered) |
| `Q` / `Shift+Q` | Status / full board summary | `M` | Battle panel and maths |
| `A` | Attack with focused card | `C` | Coach panel |
| `+` or `=` | Give DON!! to focused card | `U` / `Shift+U` | Rewind one move / to my last decision |
| `I` | Inspect focused card | `R` | Rewind list |
| `E` | End turn | `K`, `.`, `[`, `]`, `S` | AI playback, Skip to my decision |
| Enter, Space, Shift+F10 | Action menu / activate | Escape | Back out one level |

**The shortcut sheet** opens with `?`, from the game menu ("Keyboard shortcuts") and from the Help entry in the app header. That Help entry is in the same place on every page (WCAG 3.2.6). The sheet is a modal dialog with the tables above, grouped by task, and with the current settings shown. It is printable, and its content is also a page in the rules reference. It includes a **legend of the keyword glyphs** used at compact density (⛨ Blocker, » Rush, »C Rush: Character, ×2 Double Attack, ⊘ Banish, ⤳ Unblockable, T Trigger) and of the legal-action glyphs (▶ ⚔ ◆ ⌖ ⚡); the Rules page carries the same legend (UX-R16).

### 3.15 Conflict rules (WCAG 2.1.4 and screen readers)

1. **Scoped to focus.** Single-character shortcuts fire only while focus is inside the board region. They never fire in text inputs, in search fields, inside dialogs, menus or the coach panel, or on any other page. This meets 2.1.4's "active only on focus" option.
2. **No switch-off in v1.** There is no Settings switch for single-key shortcuts; 2.1.4 is met by the focus scope in item 1 alone (the "active only on focus" option). Every command is also available through the action menu, the decision panel buttons, the game menu and the coach panel. A switch and a remapping editor are in the backlog (M10 fix round W5-2: the document promised a switch that was never built).
3. **Reserved keys we never bind:** screen-reader modifier chords (NVDA key Insert or CapsLock, JAWS Insert, VoiceOver Ctrl+Option); Alt+letter (browser menus, Windows); Ctrl+letter and Cmd+letter except the Z alias; function keys (F6 cycles the browser's address bar, F7 is caret browsing); and Tab traps.
4. **Default actions handled in the board:** the board calls `preventDefault` for keys it consumes. These include Space (page scroll), `/` and `'` (Firefox quick find; `?` is Shift+/), and arrows (scroll).
5. **Screen-reader modes.** Inside the application region, NVDA and JAWS pass keys to the page. Outside it, the virtual cursor works normally. VoiceOver's Quick Nav and Single-Key Quick Nav intercept arrows and letters when they are on. The board's help text, and the VoiceOver test script (§11.3), tell the user to turn Quick Nav off on the board (press Left and Right arrow together) and to leave Single-Key Quick Nav off.
6. **Two-key sequences have no timeout.** After `G`, the popover waits for the next key or Escape (WCAG 2.2.1).
7. **Decision-scoped letters** (review-1 C22, UX-R36). A letter shown on a decision's button is active only while that decision is open, is always printed on the button, and overrides the board-scope meaning of the same letter for that time. One letter never has two meanings inside one scope. The complete context-key table:

   | Scope (active only while open) | Keys | Board key it overrides |
   | --- | --- | --- |
   | Rock-paper-scissors (only when chosen in Settings; "Roll for it" is the default and needs no keys) | `R` rock, `P` paper, `S` scissors | `R` rewind list, `P` current decision, `S` skip |
   | First or second | `1` first, `2` second | none |
   | Mulligan | `K` keep, `R` redraw | `K` pause AI, `R` rewind list |
   | Action bar (on the selected card, PD-9) | the letter printed on each item (`P` Play, `A` Attack…, `+` Give DON!!…, `E` Activate) | `P`, `A`, `+`, `E` |
   | Lethal puzzle | `N` No lethal | none |
   | Mulligan trainer item | `K` keep, `R` redraw | as mulligan |
   | Drills, any item (timer on) | `Space` pause the clock (shown on the timer) | none |
   | Hotseat defence | hold `R` to see your hand | `R` rewind list |
   | Review, Overview | `N` / `Shift+N` next / previous flag, Enter Study | none (review is not the board) |
   | Review, Study | `N` / `Shift+N` next / previous flag, Esc back to Overview | Esc's "back out" meaning |

   These are removed as double meanings: the tutorial has no "re-read" key (the step text is the current decision, so `P` focuses it as anywhere else, and a **Read again** button repeats it); the Trigger has no `A`/`H`; optional prompts have no `U`/`N`; drills pause on the timer's own control, not `P`.

### 3.16 Other screens

| Screen | Keyboard model |
| --- | --- |
| Tutorial | Same board model. The step text is the current decision and lives in the decision panel, outside the board's application region: `P` focuses it like any decision, and its **Read again** button repeats it. Every instruction names a real input (`flows.md` F2). Constrained steps offer only the taught action, and "Show me" moves focus to the highlighted target. Leave tutorial is a button and is always reachable. |
| Review | Two modes (review-1 C21, `learning-ui.md` §4.1). **Overview:** the turn timeline is one `role="application"` region (L-SR3: NVDA's browse mode keeps arrows and N outside it) with a roving tab stop, two rows ("You", "<Leader>'s notable moves") and the mulligan as column 0: Left/Right move between turns, **Up/Down between the two rows**, Home/End to the ends, Enter or Space chooses the cell (on a turn with several flags, the next flag); the flag list under it is a sortable, filterable `listbox` (Up/Down, Home/End, Enter opens Study, F goes to the kind filter) and a tab stop of its own, so every action is reachable without the arrows; `N` / `Shift+N` jump to the next / previous flag; the explanation is a document region; the pinned footer holds Study this moment, Play from here and Practice this. **Study:** Enter on a flag (or "Study this moment") switches to the restored board at native size, read-only, using the board's own tab order and `Q`; the rail holds the explanation and the footer; the rail header holds "← Overview" and the previous/next flag stepper. Escape returns to Overview with focus on the same flag. |
| Drills | The board model for puzzles. Mulligan and Counter-or-take use the dialogs above. **No answer is pre-focused or pre-styled** (UX-R7): focus starts on the hand or the prompt, the answer buttons have equal weight in a fixed order (Keep, then Redraw). Timer controls are in §8. |
| Deck builder, card browser | Search is a `combobox`; results are a `grid` with arrow navigation; Enter adds; `Delete` removes from the list; import and export use a textarea and buttons. |
| Meta explorer | Archetype tiles are links in a list (one tab stop, arrows move across it, Enter opens the guide, `M` the grid). A guide is a document: one `h1` that takes focus, sourced tags are links, our inference carries the words "our reasoning", and every source link is a 24 px target (WCAG 2.5.8; all 12 guides are under axe in e2e). The matchup grid is a `table` with row and column headers; its cells are a roving tab stop (arrows, Home and End) and each is read "Rocks against Kaido: record 16–20, Rocks W–L, plan available, inference"; Enter opens a dialog that takes focus, Escape returns to the cell. |
| Learn, Progress | Standard document semantics; each page's `h1` takes focus on route change. A lesson row is one link read as a sentence with its state ("not started", "read", "passed"). Progress opens on one recommendation card ("Work on: …") that names a lesson and its numbers; every chart is followed by a table of the same numbers; "Export progress only" is a button and downloads, it sends nothing. |
| Rules reference, Show me | The search is a `combobox` over a `listbox` (Up/Down, Enter opens, Escape clears); the result count is a polite status line. An entry is a document. **Show me** runs the real board with the tutorial card (the card's text takes focus, "Do this" names a real key); Escape goes back to the rule with focus on "Show me". Citations in lessons, the tutorial and drills open the entry in a new tab and say so in their name. |
| Settings, rules reference, glossary | Standard document and form semantics. Text reflows at 320 CSS px (WCAG 1.4.10). |

## 4. Focus

### 4.1 Visible focus (WCAG 2.4.7; aiming at 2.4.13)

- The focus indicator is a **two-tone ring**: a 2 px light outline outside a 2 px dark outline, at a **4 px offset** (`visual-system.md` §4 "Rings"). On a legal or selected card the focus ring sits **outside the legal ring**: legal ring 3 px at 3 px offset (3–6 px out), focus gap 6–8 px, focus ring 8–10 px. Hand neighbours must not overlap each other's rings at compact density (`board.md` §3.5; UX-R48). One of the two tones gives at least 3:1 against any card art or playmat behind it (WCAG 1.4.11). The tokens live in `visual-system.md`, and the M0 contrast check covers them.
- Focus is shown with `:focus-visible` for keyboard and programmatic focus. A pointer click does not draw the ring, but a decision that moves focus does.
- The **legal** decoration is a **solid ring plus an action glyph** in the card's corner (▶ play, ⚔ attack, ◆ receive DON!!, ⌖ target, ⚡ ability; `board.md` §2.5). The glyph carries the non-colour meaning. Focus stays distinct from it by position (outside) and by its two-tone ring, so a focused legal target shows both. (Review-1 C6: a dashed outline on busy art read as noise or as "disabled".)
- In forced-colors mode (Windows High Contrast) the legal ring uses `ButtonText` and the focus ring uses `Highlight`, and decorations use borders, never backgrounds alone. Both must stay distinguishable; a forced-colours screenshot of a focused legal card is reviewed at M3.

### 4.2 Focus never obscured (WCAG 2.4.11)

No author content may cover the focused element, even partly where avoidable, and never entirely:

| Overlay | Rule |
| --- | --- |
| Hover zoom (pointer) | It appears in the preview dock (`board.md` §3.12), which checks the focused or hovered element's rectangle and opens at its alternate position if it would intersect. Its default place is over the log and coach, below the rail notice; while the decision panel is tall it opens on the board's top-left (UX-V1). It never covers the decision panel or the rail notice, and it closes when focus moves on. After any keyboard input, hover zoom is suppressed until the pointer moves again. |
| Kept card preview (click, Enter or `I` on a card; one view since 2026-11-30) | The preview dock once its card is clicked (`board.md` §3.12): a **non-modal** dialog named "Card details: <name>", `aria-describedby` the card text. A click leaves focus where it is; `I`, Enter on a card that cannot act, and Details move focus to its close button. Escape inside it closes it and returns focus. Nothing behind it is inert. The passing (hover or focus) preview stays `aria-hidden` with nothing focusable. |
| Action menu, Count dialog | Placed beside the card, flipping side to stay clear of it. The board never scrolls. |
| Reveal tray (hidden-zone candidates) | Docked over the log, below the rail notice, with a scrim over the rail only, like the trash viewer (review-1 C2). The log and coach under the scrim are inert. It never covers the board, the rail notice or the decision panel. |
| Life-card reveal (Trigger) | Not a tray: while the decision panel is tall, the revealed card renders inside the decision body above the two choices (`board.md` §3.12, UX-V1). Nothing covers the panel, the notice or the board. |
| Any scrim | Whatever a scrim covers is `inert`, so Tab never lands under it. Tested by the 9-point focus probe: 0 stops hidden at any sample point. |
| Battle panel, defence planner | The decision panel's body in the rail (`board.md` §3.9–3.10), growing upward over the log in its tall state. Never over the board, so never over a legal target or the attacker. |
| Hand fan (overlapping cards) | The focused card is raised (z-order) and shown in full. Its neighbours never cover it. |
| Staged counters and card chips | Staged tags and status chips sit inside the card's art window (`board.md` §2.3). **Your Life count plate is never covered** by a raised hand card, a staged tag or a chip (UX-R14). |
| Coach panel | A docked section of the rail; it takes height from the log, and never resizes or overlays the board (review-1 C4). |
| Toasts and announcements | None are visual-only and none float over the board. Status text sits in the decision panel or the log. |
| Rail notice and rail header | Columns, not overlays: they never cover focus. |

A Playwright check focuses every focusable element in each mode at both resolutions and asserts that the element's bounding box is not fully covered by any other element (`elementsFromPoint` sampled at its centre and four inset points). The same check samples the four Life count plates and the two cost-area counts in every board state and fails if any is covered.

### 4.3 Focus management rules

- Opening a dialog moves focus into it. Closing it returns focus to the element that opened it, or, if that element is gone (a card that left the field), to its zone.
- When a focused card leaves its zone (K.O.'d, returned), focus moves to the same slot index in that zone, or to the zone itself if it is now empty. Focus is never lost to `<body>`.
- After an AI move, focus stays where the player left it unless a new human decision arrives (§3.2).
- A rewind restores focus to the zone of the rewound move's first card, or to the decision panel.

## 5. Target size (WCAG 2.5.8)

The minimum for every pointer target is **24×24 CSS px** at 1280×720 and 100% zoom, unless the spacing exception applies (a 24 px circle centred on each target does not intersect any other target). Primary controls (End Turn, Confirm, Commit, the Defend buttons, Hint) are at least 44×44 px.

| Element | Rule at 1280×720 |
| --- | --- |
| Cards on the field and in hand | Far above the minimum; the card is the target. Overlapping hand cards: the visible strip of each card is at least 24 px wide, or the hand stops overlapping and scrolls. |
| **Given DON!! badge** | **One badge per card**, showing the count ("×2"), not one per DON!!. The badge is **part of the card's target**, not a separate target, so it has no minimum of its own. Its text still meets contrast, and it is at least 20 px tall for legibility. Where the badge must be a separate target (the "Given to Zoro" class in a DON!! pick), the pick happens in the Count dialog's rows (§3.7), whose spinbutton steppers are at least 24×24. |
| Cost-area DON!! | Two targets ("active", "rested") of at least 44×24, not one per DON!! card. |
| Opponent's hand backs | One target for the zone. |
| Phase stepper chips | Read-only; not targets. |
| Count steppers, Counter-lane unstage buttons, timeline flags, flag-list rows | At least 24×24. |
| Card text links in the inspector (keywords to glossary) | Inline links in a sentence are exempt under 2.5.8; they are still at least 24 px line height. |
| Event log rows | Each line is **one 24 px-tall row button** (focus or hover highlights the cards it names); "Why?" is a **24 px chip** at the row's end; card names are secondary targets inside the row, never stacked targets under 24 px (UX-R37). |
| Rail notice ⓘ | At least 24×24. |

A Playwright script measures every interactive element's box in each mode at both resolutions, and fails on any target under 24×24 that does not meet the spacing exception.

## 6. Colour and contrast

### 6.1 No colour-only meaning (WCAG 1.4.1)

| Meaning | Colour is backed by |
| --- | --- |
| Active vs rested | 90° rotation, plus a "rested" icon, plus the accessible-name state |
| Playable or legal target | Solid ring plus an action glyph (▶ play, ⚔ attack, ◆ receive DON!!, ⌖ target, ⚡ ability), plus the action menu |
| Your side vs the opponent's | Position, zone labels, and names ("Opponent's Leader") |
| Power raised or lowered | ▲ or ▼ and a signed number ("+2000"), never only green or red text |
| Battle result in the panel | Words and an icon, styled from the player's side: "✓ Hit lands" or "✓ K.O.s King" on your attack, "✕ Hit lands" when defending, "Ties go to the attacker" |
| Whose turn it is | The words in the midline and the rail-header chip ("Your turn" / "Opponent's turn"), plus a 4 px bar on the acting player's half of the mat edge (UX-R12) |
| Card colours (game data: Red, Green, …) | Colour names next to swatches in the inspector, filters and deck builder; multicolour cards list each name |
| Review flags | A distinct icon shape per category, plus a text label |
| Lethal detector, coach alerts | Icon plus text ("Lethal: yes"); never a coloured light alone |
| Staged vs unstaged | The card rises with a ✓ and a "+2000" tag, a number in the Counter lane, and the state "staged" in its name |
| Errors and unavailable options | Text reason from `whyNot`, plus an icon |

### 6.2 Contrast

- Text 4.5:1 (large text 3:1). UI components and graphical objects 3:1 (WCAG 1.4.3, 1.4.11). This applies in both the dark default and the light theme.
- Numbers drawn over card art (power, cost, counts) sit on solid chips, never directly on art. Text over art uses a scrim token from `visual-system.md` that reaches 4.5:1 against the art's worst case (pure white).
- The token-pair contrast check runs at build time (PLAN M0). Axe checks rendered contrast in every flow (§11.1).
- Colour-vision checks: in M3 and M10, the visual-regression run takes extra screenshots with Chromium's emulated vision deficiencies (protanopia, deuteranopia, tritanopia, achromatopsia, via the DevTools protocol), and the reviewer confirms that every row of §6.1 still reads.

## 7. Motion and flashing

- **Reduced motion.** `prefers-reduced-motion: reduce` and the in-app setting "Reduce motion: follow system / on / off" (the in-app setting wins) both turn off movement:
  - card travel (deck to hand, hand to field, field to trash) becomes an instant move with a static "just moved" marker on the destination that stays until the next move;
  - the Trigger flip becomes a crossfade of 150 ms or less;
  - rest and active rotation becomes instant;
  - no screen shake, no parallax, and no zoom-in transitions.
- **No flashing.** Nothing flashes more than three times in any second (WCAG 2.3.1). Attention cues (lethal available, a new decision) are static outlines or icons. Any pulse lasts at least 2 s per cycle, stops after three cycles, and is off under reduced motion. Damage feedback never uses full-screen colour flashes.
- **Opponent speed** is separate from reduced motion: one control, Step · 0.5× · 1× · 2× · 4× (§3.13), in the decision panel during AI turns and in Settings. Reduced motion does not slow the game down; it removes movement.
- **Auto-moving content** (AI playback) can be paused, stepped and slowed (WCAG 2.2.2).
- **Sound effects** ([sound.md](sound.md)) are off until the player turns them on, in Settings or in a game's menu, and stop at once when turned off. The longest, the crowd at a won game, lasts 3.2 s, and nothing plays by itself when a page opens. They never carry information that is not also shown and announced. They play as ambient sound, beside a screen reader or the player's music.

## 8. Timing (WCAG 2.2.1, 2.2.2)

| Place | Policy |
| --- | --- |
| Every game decision | No time limit. The engine waits indefinitely. |
| AI turns | Paced for following along, pausable, steppable (§3.13). The ≤8 s AI-turn target (ARCHITECTURE §4.1) is about not making the player wait; it never makes the player hurry. |
| Blunder warning | The 300 ms cap (ARCHITECTURE §5) limits the system, not the player. The warning never auto-dismisses; it stays in the confirm until the player acts. |
| Tutorial | No timers. Text never auto-advances. Exit and resume at any step. The timing log (`usability-plan.md` §7) records time; it never limits it. |
| Drills and puzzles | **Untimed by default** (`curriculum.md`). One option list, in Settings and on each start screen: **Untimed (default) · 50% · 100% · 200% · 400% · 1000%** of the base time (review-1 C13; 1000% meets 2.2.1's "at least ten times the default"). It can be changed or switched off at any time, including mid-item. Pausing stops the clock, and timed results never gate progress. |
| Go-to (`G`) and other key sequences | No timeout. |
| Hover and focus content | Persists until dismissed or until focus or hover leaves (WCAG 1.4.13); Escape dismisses it. |
| Messages | No toast-only messages. Every status also lands in the decision panel or the game log. |
| Sessions | No session expiry: everything is local. |

## 9. Screen readers

### 9.1 Names and states

Accessible names are built by one module in `app/` from the player's view plus `derive` output. Each element has a **short name** (read on focus) and a **description** (`aria-describedby`, read after a pause, or on demand with `I`). Settings → Accessibility → "Card announcements: brief / standard / full" sets how much goes into the name.

| Element | Name (standard verbosity) | Description |
| --- | --- | --- |
| Your Character | "Roronoa Zoro, rested, 7000 power, 2 DON!!" | "Character, cost 3, base power 5000, +2000 from DON!! this turn. Rush. Played this turn. Actions: attack, give DON!!. Enter for actions, I to inspect." |
| Card during the opponent's turn | "Roronoa Zoro, active, 5000 power, 2 DON!! (no bonus on opponent's turn)" | as above; CR 6-5-5-2 |
| Your Leader | "Your Leader, Monkey.D.Luffy, active, 6000 power, 1 DON!!, 4 Life" | leader ability summary, "Once per turn: used" if spent |
| Opponent's Character | "Opponent's Kaido, rested, 10000 power" | "Can be attacked" when it is a legal target |
| Hand card | "Gum-Gum Red Hawk, Event, cost 2, Counter +4000, playable" or "…, not playable now" | full text, "effect not automated" badge if unscripted |
| Opponent's hand | "Opponent's hand, 6 cards; 1 known: Kaido" | |
| Life | "Your Life, 4 cards, face down" | face-up Life cards are separate items |
| Deck, DON!! deck | "Your deck, 32 cards", "Your DON!! deck, 3 cards" | "Top card known: …" when the view says so |
| Trash | "Your trash, 7 cards, top: Nami" | "Enter to browse" |
| Cost area items | "6 active DON!!", "1 rested DON!!" | |
| Empty slot or zone | "Your Stage, empty" | |
| Staged counter | "Staged 1 of 2: Sanji, +2000, to Leader" | "Enter to change target or unstage" |

Rules for names:
- **Order:** identity, state, power, DON!!, then anything else. Power is always the **current derived** value. The base value is in the description when it differs.
- **Words, not glyphs.** "+2000", not "▲2000"; "DON!!" is spelled as printed, and the glossary teaches its pronunciation ("don").
- Card art images have `alt=""`, because the element's name already carries the card. The text card fallback uses the same name.
- State changes on a focused card (it gets rested, its power changes) update the name and are also announced through the live region (§9.3), because SRs do not re-read a focused element's changed name reliably.

### 9.2 Status summary (`Q`)

`Q` speaks one polite message:

"Turn 6, your Main Phase. You: 4 Life, 5 cards in hand, 3 of 7 DON!! active, 3 Characters. Opponent: 3 Life, 6 cards in hand, 2 Characters, 1 rested."

`Shift+Q` speaks every zone of both boards in tab order. It is long by design, and the player can stop it with the screen reader's own stop key (Ctrl).

### 9.3 Live-region announcement policy

**Plumbing**
- Two regions exist in the DOM from page load and are never removed: `#announce-polite` (`role="status"`, `aria-live="polite"`) and `#announce-assertive` (`aria-live="assertive"`, no `role="alert"`: NVDA with Firefox speaks an alert only when it first appears). Each assertive message is a fresh child node, removed a second later (M3 pass FF1, F6b).
- The game log is `role="log"` with **`aria-live="off"`**. It is the full, readable history, but it is not spoken automatically, so nothing is said twice.
- One **announcer** module consumes **projected** events (ARCHITECTURE §2.8) from the store. It groups them by `intentId` into **one sentence per player move**, and writes the sentence into a region.
- **Spacing (L-SR20):** one polite region holds one text, so two writes within about 100 ms lost the earlier one. Polite lines are queued at least 300 ms apart, in order; a line after a quiet spell is written at once, and a backlog of more than three waiting lines is merged into the last one (nothing is dropped). A reveal or rewind clears the queue. Assertive lines are not queued.
- **Repeated identical strings:** VoiceOver may skip a string that equals the previous one. The announcer alternates between two polite nodes and clears the old one after 1 s.
- **Suppression:** if the same move also moved focus to an element whose name carries the information (a new decision prompt), the live message is dropped.

**Settings** (Settings → Accessibility; the game menu offers the same):

| Setting | Options (default first) |
| --- | --- |
| Opponent moves | Each move / Turn summary only / Off |
| Your own moves | Confirm briefly / Off |
| Power changes from effects | Announce / Off |
| Move focus to new decisions | On / Off (off: a polite "Your decision: block or counter. Press P." instead) |
| Coach alerts (lethal detector, tempo) | Off / On |

**Per event type**, for moves that the screen-reader user did **not** make. Your own moves, with "Confirm briefly", use the same sentence in the second person.

| Event (§2.8) | Announced as | Politeness |
| --- | --- | --- |
| `PhaseChanged` | Only at the start of your turn and your Main Phase, merged with Refresh, Draw and DON!!: "Your turn 7. Drew Nami. 2 DON!! placed; 7 DON!! active." The opponent's phase changes are folded into the AI turn summary. | polite |
| `CardMoved`: draw | Yours: named. Opponent's: "Opponent drew 1." | polite |
| `CardMoved`: play | "Opponent played Kaido, cost 10, resting 10 DON!!." | polite |
| `CardMoved`: search or reveal to hand | Named only if revealed in the view: "Opponent added Nami to hand (revealed)." Otherwise "Opponent added 1 card to hand." | polite |
| `CardMoved`: to trash, deck, Life | Named for open destinations; counts only for secret ones. | polite |
| `DonPlaced`, `DonGiven` | Folded into the move: "Opponent gave 2 DON!! to Kaido; Kaido 12000." | polite |
| `PowerModified` (by effect) | Merged into the move's sentence: "…; your Zoro −2000 this turn, now 3000." Battle-only modifiers go in the battle sentence. | polite |
| `AttackDeclared` against you | When focus moves to the defence planner, the panel heading carries it and no live message is sent. With "move focus" off: "Opponent's Kaido, 12000, attacks your Leader, 5000. Your decision." | **assertive** when focus does not move; otherwise none |
| `AttackDeclared` by you | "Zoro attacks opponent's Leader, 7000 vs 5000." | polite |
| `BlockerActivated` | "Opponent blocks with Jinbe, 6000." | polite |
| `CounterPlayed` | Merged per Counter Step: "Opponent countered +3000; Leader now 8000 vs your 7000." | polite |
| `DamageDealt` | "Hit. Opponent takes 1 damage, 3 Life left." For you: "You take 1 damage, 3 Life left; Life card added to hand: Sanji." | polite |
| `TriggerRevealed` | Opponent's: "Opponent reveals Trigger: Gum-Gum Red Hawk, <trigger summary>." Yours: through the Trigger prompt (§3.10). | polite |
| `KO` | "Your Zoro was K.O.'d." / "Opponent's Kid K.O.'d." | polite |
| `ReplacementApplied` | Named by its card: "Rosinante's effect: took a Life card instead of the K.O." | polite |
| `EffectActivated` | Folded into the move's sentence, by ability name: "Kaido [On Play]: K.O.'d your Zoro." | polite |
| Auto-skipped decision (§2.3) | "No Blockers available." / "No counters in hand." / "Effects resolved in the suggested order." | polite |
| Rewind | "Rewound to before: gave 3 DON!! to Zoro. Your Main Phase, turn 5." | polite |
| `GameEnded` | "You win: opponent's Leader hit at 0 Life. Review is ready." / "You lose: …" | **assertive** |
| `Anomaly` | Development builds only: "Engine anomaly logged." | polite |
| Hint, Why, Lethal results | "Hint ready: …" (first sentence only; the full text is in the coach panel). | polite |

**AI turns: summarised, not flooded.**
1. **Each move (default).** The AI's moves play one at a time at the chosen pace (§3.13). The announcer emits one sentence per move, timed to the animation. Speech cannot be detected, so the pace setting is the user's control. Step pace (wait for `.`) is suggested on the accessibility settings page for screen-reader users.
2. **Auto-collapse.** At 2× or 4× pace, after a Skip, or when more than 3 AI moves would be announced within 4 s, the announcer stops speaking each move and holds them for the summary. It still announces attacks that need your decision.
3. **End-of-turn summary**, always: "Opponent's turn 6: played Kaido and Nami; 3 attacks; you took 2 damage, Life 4 to 2; your Zoro was K.O.'d. Your turn 7. Drew Usopp. 7 DON!! active." Every detail is in the game log (`G`, `g`).
4. **Decisions inside the AI turn** (block, counter, trigger, optional windows) always interrupt playback, and "Skip to my decision" always stops at them. The AI waits for you; nothing is decided for you.

**Hidden information.** The announcer takes only projected events and the player's view. A unit test runs the announcer on two states that differ only by a permutation of hidden cards (the same pair the engine's leak test uses) and asserts the strings are identical.

## 10. WCAG 2.2 AA checklist: how each criterion is met

The criteria that need design decisions are listed here. The rest (for example 2.4.2 Page titled, 3.1.1 Language) are routine and are covered by axe and the M10 audit.

| SC | How |
| --- | --- |
| 1.1.1 Non-text content | Card art `alt=""`, with the name on the element; icons have labels; decorative chrome is hidden. |
| 1.3.1 Info and relationships | Zones are named groups; landmarks for header, board, coach (`aside`), log, main content; review timeline and matchup grid use real list and table semantics. |
| 1.3.2 / 2.4.3 Meaningful sequence, focus order | §3.1 table and test. |
| 1.3.4 Orientation | No orientation lock: phones get "The board needs a bigger screen" in both orientations (a size limit, not an orientation one), and portrait tablets get the stacked variant (R5, closed). |
| 1.4.1 Use of colour | §6.1. |
| 1.4.3 / 1.4.11 Contrast | §6.2, §4.1. |
| 1.4.4 / 1.4.10 Resize, reflow | Documents reflow at 320 px. The board is a two-dimensional layout under the reflow exception, and at 200% it switches to `board.md`'s tablet layout. Risk R6. |
| 1.4.12 Text spacing | No fixed-height text boxes. Truncated card names keep the full name in the accessible name and in a tooltip. Tested by injecting the 1.4.12 spacing CSS in M10. |
| 1.4.13 Content on hover or focus | Hover zoom is dismissible (Escape), hoverable and persistent (§4.2). |
| 2.1.1 / 2.1.2 Keyboard, no trap | §3; dialogs trap focus intentionally and Escape always exits. |
| 2.1.4 Character key shortcuts | §3.15. |
| 2.2.1 / 2.2.2 Timing, pause | §8, §3.13. |
| 2.3.1 Three flashes | §7. |
| 2.4.7 / 2.4.11 Focus visible, not obscured | §4. |
| 2.5.1 Pointer gestures | Long-press zoom has `I` and the Inspect menu item; no multi-point gestures. |
| 2.5.2 Pointer cancellation | Actions fire on pointer-up; a drag dropped outside a legal target, or cancelled with Escape, does nothing. |
| 2.5.3 Label in name | Visible button text starts the accessible name ("End turn", not "Finish"). |
| 2.5.7 Dragging movements | Click is primary (PROMPT.md); drag is only an accelerator. The hands-on table's steps (board.md §4.3a) are each a click on the card or pile, and Enter (Do it) or D (Do the rest) from the chore bar, which takes focus where the decision panel would. |
| 2.5.8 Target size | §5. |
| 3.2.1 / 3.2.2 On focus, on input | Focus never triggers an action; toggles never commit. Only explicit commit buttons and Enter commit. |
| 3.2.6 Consistent help | Help (shortcut sheet, rules reference) is in the same header position on every page. |
| 3.3.1 / 3.3.3 Error identification, suggestion | `whyNot` text names the rule; import errors in the deck builder name the line and the fix. |
| 3.3.4 Error prevention | Irreversible game steps are confirmable or rewindable (principle 3); import never overwrites without a confirm. |
| 3.3.7 Redundant entry | Settings and deck choices persist locally. |
| 3.3.8 Accessible authentication | No accounts. |
| 4.1.2 Name, role, value | §9.1; custom widgets follow the ARIA Authoring Practices patterns named in §3. |
| 4.1.3 Status messages | §9.3. |

## 11. Testing

### 11.1 Automated (CI, every push)

| Check | Tool | Gate |
| --- | --- | --- |
| Axe on every distinct UI state: board in Explore, Target, Count, Pick, Order and Defend modes; inspector; trash list; rewind list; shortcut sheet; coach panel open; review with a flag selected; each tutorial step; each drill; deck builder; meta explorer; settings | `@axe-core/playwright`, tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` | Zero violations. `incomplete` results are saved as a CI artifact and read at each milestone review. |
| Keyboard-only full game vs Rookie | Playwright, keyboard events only, no `click` | Must finish (PLAN M3). |
| Tab order matches §3.1 at both resolutions | Playwright | Exact sequence. |
| Focus visible and not obscured | Playwright: focus each element; screenshot the ring; occlusion sampling (§4.2) | No fully covered focused element. |
| Target size | Playwright box measurement (§5) | No undersized target without spacing. |
| Reduced motion | `page.emulateMedia({ reducedMotion: 'reduce' })`; assert no element has a running transform transition | Zero moving animations. |
| Forced colours | `page.emulateMedia({ forcedColors: 'active' })`; screenshots | Reviewed at M3 and M10. |
| Announcer strings | Vitest snapshots: one per event type and per setting, from planted scenarios | Snapshots match. |
| Announcer leak test | Vitest property test (§9.3) | Identical strings. |
| No network from logs and settings | Playwright request log during the tutorial and settings flows | Only the app origin and the art origins. |
| JSX lint | `eslint-plugin-jsx-a11y` | No errors. |
| Token contrast | Build-time script (PLAN M0) | All pairs pass. |
| Lighthouse accessibility | Lighthouse CI at M10 | ≥ 90 (PLAN M10). |

### 11.2 Manual screen-reader passes

**When:** M3, the learning slice (L), M7 (all three required by PLAN §5), and M10 (PLAN M10's audit), which repeats all three scripts.

**Matrix:**
- NVDA (current stable) with Firefox (current) and with Chrome (current), on Windows 11;
- VoiceOver with Safari, on the current macOS.

Versions are written into each pass record.

**Who runs them, and how** (proposed decision PD-4, §13):
1. **Scripted run (agent).** Guidepup (`@guidepup/playwright`) drives VoiceOver on macOS and NVDA on Windows and returns the spoken-phrase log (checked 2026-10-28: https://github.com/guidepup/guidepup). The agent runs each script below with Guidepup and saves the spoken log next to the pass record. VoiceOver runs locally on the owner's Mac. NVDA runs on a Windows GitHub Actions runner via a manual `workflow_dispatch` job, never per push. A subagent compares each log against the "expect" column.
2. **Human listening pass (owner or an invitee).** The same script by hand, with VoiceOver, about 30 minutes. NVDA by hand needs a Windows machine or VM; if the owner has none, the NVDA pass is the scripted run only, and the record says so (risk R9).

**Records:** `docs/design/a11y-passes/<milestone>-<reader>-<browser>.md`. Each record holds the versions, every step's result (pass, fail, or note), the spoken-log excerpt for any failure, and the findings with severity 0–4. Severity 3 and 4 findings block the milestone, as in the verification ritual.

**Setup common to all scripts:** a fresh profile; Settings defaults except "AI pace: Step"; scenario starts from fixed `ScenarioSpec` seeds so the expected text is stable; VoiceOver Quick Nav off; NVDA in its default configuration.

### 11.3 Script: M3 (board, every decision type)

Scenario: `a11y-m3` (hotseat off, vs Rookie, both decks with Blockers, Counters, a [Trigger] and a two-target effect).

| # | Do | Expect |
| --- | --- | --- |
| 1 | Load the game; press Tab from the page top | Skip link "Skip to decision"; then the board's name "Game board, turn 1, your Main Phase" and its role description |
| 2 | Tab through every zone | Each zone in §3.1 order, with its name and count; empty zones say "empty"; the decision panel comes right after your hand |
| 3 | `Q` | The status summary (§9.2) |
| 4 | Your hand: arrows; `I` on a card; Escape | Each card's name and playable state; the inspector opens with full text; focus returns to the card |
| 5 | Enter on a playable Character; choose Play | Menu items with costs; after playing: "Played Nami, rested 2 DON!!." Focus is on the new card or the hand |
| 6 | `+` on your Leader; Up twice; Enter | Count dialog "1 of N"; "3: Leader 8000"; "Gave 3 DON!! to Leader. Leader 8000." |
| 7 | `A` on a Character played this turn | "Nami can't attack: it was played this turn." No dialog |
| 8 | `E` (it ends the turn at once; `U` undoes it, flows D1); let Rookie play its turn at Step pace, pressing `.` for each move | One sentence per AI move; the end-of-turn summary (plays, attacks, damage to you, your K.O.s) |
| 9 | When attacked: the defence planner | Focus moves to it; the heading reads the attack; Blockers listed with previews; the primary reads "Take the hit" and Enter alone does not commit it |
| 10 | Choose "No block"; stage one counter that ties; check the footer; stage a second; Enter | After the first Space: the tie wording and a footer of "Take the hit" (primary) and "Play anyway · still hits"; after the second: "Counter plus 3000, survive" as the primary; Enter plays the counters; then the result |
| 11 | Take a hit that reveals a [Trigger] | The Trigger prompt with two buttons; the result is announced |
| 12 | Your turn: `A` on the Leader; arrows; Enter; Enter | Only legal targets cycle; the confirm reads the `preview` maths; "Leader attacks…" |
| 13 | Resolve the two-target effect (Pick mode) | Count line "1 of up to 2 chosen"; an unavailable candidate gives its reason; commit |
| 14 | Resolve an `order` decision (two simultaneous triggers) | "Choose what resolves first": each option names its source and where it stands ("Kaido (Character slot 2)"); choosing one commits; focus stays on the page |
| 15 | `U`, then `R`, then choose a move and confirm | The rewind sentence; the list reads each move; focus is restored per §4.3 |
| 16 | `?`, then Escape | Sheet dialog read; focus returns |
| 17 | Settings → Single-key shortcuts off; back to the board; press `A` | Nothing happens; the action menu still offers Attack (**not built**: there is no switch, M10 W5-2; the script step records that) |
| 18 | Play to the end (Rookie) | `GameEnded` is announced assertively; review link reachable |

Pass: every step's expectation is heard, with no step needing a pointer or sighted help.

### 11.4 Script: learning slice (L)

Scenario: `a11y-l` (Rocks vs Kaido, a planted position with lethal available, then the planted missed-lethal record).

| # | Do | Expect |
| --- | --- | --- |
| 1 | Declare an attack; `M` | Focus is on "Confirm attack" when the confirm opens and after `M`; its description reads attacker power, defender power, the gap, and counters needed; the panel text says the same |
| 2 | Confirm the attack and let the AI defend | One sentence for its Counter Step with the new totals, for example "Opponent countered +2000; Leader now 7000 vs your 7000. Tied: the attacker wins ties." The battle panel's text matches |
| 3 | `L`, `L`, `L`, pressed from the board with no other key between | Tier 1 "Lethal: yes, proven against any hand"; tier 2 the number of hits (focus has stayed out of the coach, so the next `L` is the app's); tier 3 the line as an ordered list in the coach panel, where focus goes |
| 4 | `C`; read the panel with the virtual cursor or VO navigation | Browse mode works there; headings and lists are present |
| 5 | Turn on the lethal detector; play on to a position where it changes | Silent by default; with "Coach alerts: on", one polite "Lethal available" |
| 6 | Open the review of the planted record | The timeline toolbar; `N` to the flag; the flag's text with its certainty label |
| 7 | Enter on the flag | The board restores read-only; focus moves to the explanation; `Q` reads the restored position |
| 8 | "Practice this" | The puzzle opens; untimed; the board model is unchanged |
| 9 | Answer with the line; or "Declare no lethal" | The result and the explanation are announced politely and are readable in a document region |

### 11.5 Script: M7 (tutorial and coach)

Run by `app/a11y/src/m7.ts` (`m7.dry.spec.ts`, `m7.nvda.spec.ts`, `m7.voiceover.spec.ts`; the dry run checks the harness with Playwright keys and no screen reader). The NVDA run is dispatched by hand: `gh workflow run a11y-nvda.yml --ref <branch> -f browsers=both -f script=m7` (`script=all` runs M3, L and M7). Four parts in one browser context, each loading its own page: **T** the tutorial (`tutorial?restart=1`), **H** the hint (`play?scenario=ub-hint-1&speed=step&opp=pirate&aibudget=iterations&start=1`), **S** Settings, **B** the blunder note (`ub-blunder-1`, the same query). The record is `app/a11y/results/<project>/m7.md`, judged against the Expect column as for M3 and L.

| # | Do | Expect |
| --- | --- | --- |
| T0 | Load the tutorial from its first step | Focus is on the step text, a group named "Step 1 of 8: The zones"; the title, the two-sentence intro and the instruction ("Do this: ..." with the keys) are read; Read again, Back (disabled) and Leave tutorial follow it; no timers anywhere |
| T1 | `G`, `L`, then the arrows through your side (step `t1-zones`) | Each zone is spoken as focus lands; the first visit of a zone adds its one line, politely; when nine are visited the done line and "Press Next to go on." are spoken and **focus is on Next** |
| T2 | Enter on Next; `G`, `H`, Enter, `P` (step `t2-first-turn`) | Enter on Next starts the step and focus goes to its text, "Step 2 of 8: Your first turn"; Jinbe is played; done line spoken; focus on Next |
| T3 | Enter on Next; `P` from the board; Read again; `G`, `L`, Right to the Leader, `+`, Enter (step `t3-don-and-power`) | `P` moves focus to the step text; Read again speaks it once more and returns focus to it; the Leader reads 6000; the done line states the number; focus on Next |
| T4 | Leave tutorial; on Home, "Continue the tutorial (step 4 of 8)"; Enter | Home offers the step; Enter reopens step 4 with focus on its step text (the step restarts, it does not resume mid-step) |
| H1 | From the board, `H` | Nothing was asked by itself. Focus moves to the hint region (a group named "Hint"); a polite "Hint: thinking." then "Hint ready: Play Yamato, attack their Leader, and end with 5 DON!! active. 4 steps. Step 1: ..."; focus stays on the region while the result arrives; no assertive line |
| H2 | Read the region in browse mode; Tab to "Show step 1 on the board"; Down, Up, Enter | The claim, the certainty ("Works against any hand"), the numbered steps and the outcome are read; Down and Up move between the "Show step N on the board: ..." buttons, each named with its step; Enter shows a step and plays nothing |
| S1 | Settings: headings; Tab to "Blunder warning"; Space | A Settings heading and a Coach section; the checkbox's description is its hint; Space checks it and a polite status says "Blunder warning: on." |
| S2 | Tab on to "Tutorial timing" | A list named "Tutorial runs" ("...: N of M steps, X min active, not finished"); buttons "Export JSON for <date>", "Export CSV for <date>", "Delete the run of <date>" |
| B1 | On a lethal turn, Tab to End turn; Enter | The turn does not end. A polite "Warning: You have lethal this turn, and this move gives it up. ..." is spoken once; the End turn button is now "Commit anyway" and its description is the note; focus stays on it; no dialog, no assertive line |
| B2 | Enter again | "Commit anyway": the note goes and the turn ends |

Not built, so not scripted: a **Show me** control in a constrained step (the step lights the cards it names and its text carries the keys); **Settings → Opponent moves: Turn summary only** (M8); the tempo meter's own switch (it is a silent meter, always shown, and is read by `C` in browse mode, not announced). Left to the owner's listening pass: a whole game after the tutorial and `W` after an AI move (S2-kit.md, task 2.4), which the harness cannot judge.

### 11.6 Script: M8 (the review)

Run by `app/a11y/src/m8.ts` (`m8.dry.spec.ts`, `m8.nvda.spec.ts`, `m8.voiceover.spec.ts`; the dry run checks the harness with Playwright keys and no screen reader). The NVDA run is dispatched by hand: `gh workflow run a11y-nvda.yml --ref <branch> -f browsers=both -f script=m8` (`script=all` runs M3, L, M7 and M8). One part, in one page context: load the planted missed-lethal game (`lethalDemo`, `play?scenario=lethalDemo&speed=step&opp=pirate&aibudget=iterations&start=1`), concede it (the game saves itself), then walk its review. The record is `app/a11y/results/<project>/m8.md`, judged against the Expect column as for M3 and L. This script replaces the review half (steps 6 to 9) of the L script, which was written before the review screen was built.

| # | Do | Expect |
| --- | --- | --- |
| R1 | Game menu, Concede, Concede; Tab to "Review this game"; Enter | The review opens with focus on the heading "Game review". A polite "Review. Analysing turn n of N." once per turn (never twice for a turn), then "Review ready: 1 flag."; the status line reads "1 flag · 1 severe". Nothing is assertive |
| R2 | Tab to the timeline; Left, Right, Down, Up, Home, End; `N` | The timeline is one tab stop (an application region). Each cell is read as "Turn 9, your turn: missed lethal, severe, holds whatever they held."; Down and Up move between "You" and the opponent's notable moves; the mulligan is column 0. `N` says "Flag 1 of 1 selected." and the flag's sentence, politely |
| R3 | Tab to the Flags list; Enter; read the rail; Escape | The list is one listbox and one tab stop; Enter opens Study (the restored board, read-only, the explanation in the rail); focus is on "Overview"; Escape returns with focus on the same flag list |
| R4 | The main navigation's "Reviews" link; Enter; Tab to the game's link; Enter | History is a table; the game's link reads as one sentence ("Lost to …, Pirate, <date>, 9 turns, 1 severe flag. Review."); Enter opens the review from the store; a polite "Review. 1 flag." and no progress line (the review is whole) |
| R5 | Tab to "Practice this"; Enter; wait five seconds on the board | Focus is on "Your Main phase"; one polite "Practice: turn 9 as it stood. Nothing is timed. ..."; for the five seconds after it, nothing of the review ("Analysing", "Review ready", "Review. n flags.") is spoken, and the review's own live region is not in the page (L-SR4: the review never speaks over a live board) |

Not built, so not scripted: the review's own "N of M" progress is too quick to hear on a short game (the 300-decision game of the e2e gate shows it); Practice for the DON!!, attack-order and mulligan kinds ("comes with the drills", M9).

### 11.7 M10 audit

All six scripts (M3, L, M7, M8, M9 and the M10 script of §11.9) on all three reader and browser pairs, plus:
- 200% and 400% browser zoom, the text-spacing CSS, forced colours and reduced motion on the eight deep states (`app/e2e/m10-audit.spec.ts`, §11.1's rows run on every route at both sizes);
- the colour-vision screenshots, read against §6.1;
- Lighthouse ≥ 90;
- a full keyboard-only game vs Warlord: the automated half is `app/e2e/m10-keyboard-warlord.spec.ts` (nightly); the human half is by hand (PROMPT.md Done when; S3 task 3.7; the sheet's item K1).

The record of this audit is `docs/design/a11y-passes/m10-wcag-audit.md` (one row for each WCAG 2.2 A and AA criterion: how it was checked, by whom, and the result; the claim the project may make and its conditions) and the generated `docs/design/a11y-passes/m10-automated.md`. The owner's VoiceOver pass is walked from one sheet, `docs/design/a11y-passes/M10-listening-pass.md`, generated by `scripts/a11y-sheet.ts` from the scripts' step tables, so the sheet cannot drift from the scripts.

### 11.8 Script: M9 (the learning layer)

Run by `app/a11y/src/m9.ts` (`m9.dry.spec.ts`, `m9.nvda.spec.ts`, `m9.voiceover.spec.ts`; the dry run checks the harness with Playwright keys and no screen reader). The NVDA run is dispatched by hand: `gh workflow run a11y-nvda.yml --ref <branch> -f browsers=both -f script=m9` (`script=all` runs M3, L, M7, M8 and M9). Five short parts in one browser context, each loading its own page: **M1** the matchup grid, **D1** the mulligan item, **D2** the drill timer (counter drill at 50%), **R1** the rules search, **P1** Progress. The record is `app/a11y/results/<project>/m9.md`, judged against the Expect column as for M3 and L.

| # | Do | Expect |
| --- | --- | --- |
| M1 | Load `meta/matchups`; Tab to the table; Right along the first row to the Kaido column; Down, Up; Enter; Escape | Focus is on "Matchup grid". Table navigation (`Ctrl+Alt+arrows`) reads row and column headers; the cell is read "Rocks against Kaido: record 16–20, Rocks W–L, plan available, inference" (the status is words, never colour alone); Enter opens a dialog that names the matchup and takes focus; Escape returns to the same cell |
| D1 | Load the mulligan drill; read the heading; Tab, Tab, Shift+Tab; Enter on Keep | Focus is on the heading, which reads the seat and the hand. **No answer is announced before the choice** (the polite region is empty). Keep and Redraw are two buttons of equal weight, neither pressed. After Enter the heading is "Correct" or "Not this time" and has focus; the polite region says it once ("Correct. You chose Keep. The guide says Keep. …") |
| D2 | Load the counter drill at 50% (15 s an item); Tab to Pause; Enter; Enter; wait | The button is "Pause", then "Resume" (the state is in its name). Pausing stops the count. A polite "10 seconds left." is spoken once when ten seconds remain; nothing is assertive; the timer never answers. (The mulligan's 10 s base time never reaches the warning, so it is scripted on the counter drill.) |
| R1 | Load `rules`; Tab to the search; type "tie"; Down; Escape | A combobox "Search the rules"; the polite status says "n results for “tie”."; Down reads each result's title and kind; Escape clears the query |
| P1 | Load `progress`; read the card; Tab to its link | Focus is on "Progress". The card's heading is "Work on: …" and it says what it is built from (with fewer than three reviewed games: "Not enough games yet: next in the course is Zones and setup."); its one link is "Start lesson Lnn" |

Not scripted: the lethal and counter boards (the board model of §11.3 applies, with the drill bar in the decision panel's slot) and Show me (its keys are the tutorial's, §11.5).

### 11.9 Script: M10 (the release shell)

Run by `app/a11y/src/m10.ts` (`m10.dry.spec.ts`, `m10.nvda.spec.ts`, `m10.voiceover.spec.ts`; the dry run checks the harness with Playwright keys and no screen reader). The NVDA run is dispatched by hand: `gh workflow run a11y-nvda.yml --ref <branch> -f browsers=both -f script=m10` (`script=all` runs all six). Five short parts in one browser context, each loading its own page, against the production build (`vite preview`), with service workers allowed (the other scripts block them): **A1** About, **E1** an unknown address, **S1** the skip link and the shortcut sheet, **O1** offline, **U1** the update prompt. O1 sets the context offline after the app shell is cached; U1 rewrites `app/dist/sw.js` with another build id so a new worker installs and waits, as `app/e2e/update.spec.ts` does, and puts the file back; it runs last. The record is `app/a11y/results/<project>/m10.md`, judged against the Expect column as for M3 and L.

| # | Do | Expect |
| --- | --- | --- |
| A1 | Load `about`; read the heading and the Version section; Tab from the heading through the credits links to the licences link | The heading "About" has focus; the version facts read as term and value pairs (Release, Build, Built, Cards through, Tournament lists as of, Rules engine); each credit link reads its source name and "(opens in a new tab)"; the licences link reads "third-party.txt (plain text, opens in a new tab)"; nothing is spoken that no key asked for |
| E1 | Load an address no page has; Tab to the first link; Enter | The heading "Page not found" has focus and "There is nothing at this address." follows; the first link is "Home"; Enter opens Home with its heading ("OPTCG Sim") taking focus; nothing is assertive |
| S1 | On Learn: Tab once from the top of the page, Enter, Tab. On the board: `?`, read the sheet, Escape | The first Tab stop is "Skip to content"; after Enter the next Tab lands inside the main region. `?` opens a dialog named "Keyboard shortcuts" and focus moves into it; Escape closes it and focus returns to the control it came from |
| O1 | Load Settings with the service worker installed; go offline; reload; open Cards and Tab to a card | Going offline speaks one polite line, "You are offline. Everything works; card art you have not seen yet shows as text.", once and nothing assertive; the reload still loads Settings; a card whose art was never cached is read by its name, number and type, never as "image" or "graphic". The offline line is in Settings only (the Home page has none: the M10 plan's text said Home) |
| U1 | On Learn with the service worker installed, Tab to a control; a new build installs and waits; Tab to the prompt's button (do not press it) | A polite status says "A new version of the app is ready, with the latest cards and fixes."; its button is "Reload to update"; keyboard focus stays on the control it was on (the prompt never takes focus); nothing is assertive |

Not scripted: pressing "Reload to update" (it reloads the page and ends the run; `app/e2e/update.spec.ts` covers the swap), and a whole game by keyboard (§11.7; the sheet's last item).



| # | Risk | Likelihood / impact | Mitigation |
| --- | --- | --- | --- |
| R1 | **`role="application"` on the board.** Users lose browse-mode reading inside the board; some screen-reader users find application regions disorienting. | Medium / high | All long text lives outside the region (coach, log, inspector, review explanations). `Q` and `Shift+Q` speak the board. The board's description says how to leave it (Tab past the hand, or `C`). Verified in the M3 pass. **Fallback** if the M3 pass fails: no application role; each zone becomes a `listbox` (cards as options, actions through a menu button beside the list), and single-key shortcuts are off by default for screen-reader users. |
| R2 | **Card images contain the card text** (1.1.1, 1.4.5). | Certain / medium | The image is decorative (`alt=""`). The card's text comes from the data in the name, the description and the inspector. Card art is third-party content whose presentation is the card itself; our own UI never uses images of text. |
| R3 | **Upstream card-text errors** reach the screen-reader user unseen (optcgapi defects, ADR 0007). | Medium / medium | Verified overrides for all 182 meta cards (PLAN M1). The inspector names the data source; the "effect not automated" badge is spoken. |
| R4 | **Single-key shortcuts** collide with assistive technology or habits. | Medium / medium | Focus-scoped (the 2.1.4 "active only on focus" option; there is no switch), reserved keys never used (§3.15); verified in every manual pass. |
| R5 | **Orientation (1.3.4).** **Closed** by review-1 C14. | — | Phones are below the board's minimum viewport in both orientations (`board.md` §6.4), so "The board needs a bigger screen" is a size limit, not an orientation lock, and 1.3.4 does not apply. A portrait tablet (820 × 1180) has the width of the 1024 layout's board column, so it gets a **stacked variant** (the board, then the rail below it), never a "turn your device" gate. If the stacked variant is deferred past v1, portrait tablets get "Continue in portrait" with a scaled board instead. Every other route works in portrait. The phone screen shows "Your game is saved on this device" only when one exists, with "Export to continue on a computer" (UX-R50). |
| R6 | **Resize and reflow on the board** (1.4.4, 1.4.10). At 200% zoom, a 1280×720 window is effectively 640×360. | High / medium | The board is a two-dimensional layout, which the reflow exception covers. At small effective viewports `board.md`'s tablet layout applies. The decision panel, battle panel and inspector are the readable channels and scale with text. Checked at M10. |
| R7 | **Live-region reliability**, especially VoiceOver with Safari (dropped or merged messages). | Medium / medium | Persistent regions, alternating nodes, no identical repeats, one sentence per move, and the game log as the fallback record. Verified per pass. |
| R8 | **AI pace vs speech.** The app cannot know when speech has finished, so moves can overrun speech. | Medium / medium | Step pace, the turn summary mode, auto-collapse (§9.3), and pause on `K`. |
| R9 | **No Windows machine** for a human NVDA pass. | Medium / medium | The scripted Guidepup NVDA run on a Windows CI runner; a human pass when the owner has Windows access (a VM is enough). Records state which kind of pass ran. |
| R10 | **No native screen-reader users** among the participants. The owner and the agent are sighted operators, and a sighted pass misses real-use problems. | High / medium | Follow the ARIA Authoring Practices patterns closely. Invite a screen-reader user if the owner knows one (`usability-plan.md`). Any accessibility claim in STATUS.md says which passes ran. |
| R11 | **Focus obscured at 1280×720** by the hand fan, coach panel or menus. | Medium / medium | §4.2 rules and the occlusion test. |
| R12 | **DON!! badge legibility** at 1280×720. | Medium / low | One badge per card with a count, at least 20 px tall, part of the card's target (§5). |
| R13 | **Contrast over card art**, which varies, and all available art carries the SAMPLE watermark. | Medium / medium | Numbers sit on chips; scrims are tuned to the worst case; the card-face study (Phase 4) covers it. |
| R14 | **Drag-only habits** from other simulators. | Low / low | Click is primary; drag is optional (2.5.7). |
| R15 | **Hover zoom** (1.4.13). | Low / medium | Dismissible, hoverable and persistent; suppressed after keyboard input (§4.2). |
| R16 | **Timed drills** (2.2.1). | Low / low | Off by default, adjustable, and switchable off mid-item (§8). |

## 13. Proposed decisions and open questions

Each is ready to be copied into `docs/DECISIONS.md` (which this agent does not edit) once accepted.

**PD-1. The board is one `role="application"` region with roving focus.** *Context:* the board needs arrow keys and single-key shortcuts, which browse mode intercepts. *Decision:* one application region for the board, with named zone groups and full announcements; reading content stays outside it. *Alternatives rejected:* per-zone `listbox` (selection semantics do not fit cards that carry action menus; kept as the R1 fallback); a single `grid` (Tab leaves a grid by convention, and the row and column announcements are noise for zones of unequal size); no role (arrows would be eaten by browse mode).

**PD-2. Multi-step actions collect input locally and commit once.** *Context:* the engine takes one pick at a time with `intentId` grouping (ARCHITECTURE §2.3). *Decision:* the Count, Pick, Order and Defend modes stage locally, send the engine actions in canonical order on one commit, and Escape never sends anything. *Alternatives rejected:* sending each pick as it is made (each pick would be a separate rewind step, and a half-made choice would be a live game state); a numeric "give N" engine action (rejected by E-D4 for search reasons).

**PD-3. Staged-set validity comes from scratch `reduce`, not a new engine API.** *Context:* the multi-select and counter staging need "can this card join the set?" without UI rules. *Decision:* the session store applies the staged picks in canonical order to a scratch copy with `reduce` and checks `legalActions` at each step. If that costs more than 16 ms per keystroke in M3, add an engine helper `checkPicks(state, picks) → { ok, selectable[], reason }`, which is an ARCHITECTURE §2.1 change. *Alternatives rejected:* UI-side validation (breaks the boundary); committing picks one by one (PD-2).

**PD-4. Screen-reader passes are scripted with Guidepup plus a human VoiceOver pass.** *Context:* PLAN requires manual NVDA and VoiceOver passes, the agent cannot listen, and the owner is on macOS. *Decision:* §11.2. *Alternatives rejected:* axe only (it cannot judge announcements); skipping NVDA (it is the most-used screen reader on Windows); paying for a remote audit (not in scope).
**Open question for the owner (not blocking):** do you have access to Windows (a machine or a VM) for a human NVDA pass at M10?

**PD-5. Phones get an honest size screen; portrait tablets get a stacked board** (revised by review-1 C14, now the same as `board.md` PD-5). *Context:* PROMPT.md asks for a rotate screen; WCAG 1.3.4 forbids orientation lock unless essential; phones are below the board's minimum in either orientation. *Decision:* phones (either orientation) show "The board needs a bigger screen" with the reading routes; portrait tablets render the stacked variant (board, then rail); no route is locked to an orientation. *Alternatives rejected:* "rotate to play" on phones (promises a board that then cannot render); a "turn your device" gate on tablets (an orientation lock 1.3.4 does not allow); a scaled board on phones (cards about 46 px wide).

**PD-6. Focus moves to decisions the human owes by default.** *Context:* when the AI attacks, a keyboard or screen-reader user must find the defence planner. *Decision:* focus moves there, and a setting turns it off. *Alternatives rejected:* announcement only (users must hunt for the prompt); a modal dialog (it hides the board the player needs in order to decide).

## 14. What the other Phase 4 documents must carry over

- **`board.md`:** the §3.1 order (and the note in its §1 that the decision panel follows the hand); the preview dock and inspector for hover zoom (§4.2); one DON!! badge per card, at least 20 px tall at 1280×720 (§5); cost-area targets as two class buttons; the coach docked in the rail; the decision tall state for defence; the tablet layout used at 200% zoom.
- **`flows.md`:** the modes in §3.2 and their Escape rules; the defence planner's order and two-button footer (§3.10); which steps confirm; that "take the hit" is never a single key; the context-key table (§3.15).
- **`visual-system.md`:** focus-ring tokens (§4.1), legal-target vs focus decorations (§4.1, §6.1), chip and scrim tokens (§6.2), reduced-motion replacements (§7).
- **`learning-ui.md`:** coach panel structure (§3.12), tiered lethal text, review keyboard model (§3.16), and the rule that the coach never takes focus.
- **Wireframes:** must support the keyboard path for S0's keyboard task (`usability-plan.md` §5.1): roving tabindex per zone in the §3.1 order, the skip link, and `P`, `G`, `A`, `+`, `E` and `U` wired (`wireframes/wf.js`).
