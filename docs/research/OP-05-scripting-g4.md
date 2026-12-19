# OP-05 scripting, group 4 of 4: readings

Start: Fri Dec 18 21:30 EST 2026. End: Fri Dec 18 21:55 EST 2026 (about 25 minutes).

Cards (24): OP05-088, 089, 090, 091, 092, 093, 094, 095, 096, 097, 099, 100, 101, 102, 103, 104, 105, 106, 109, 111, 112, 113, 116, 118. Overrides: OP05-094 and OP05-096 were `verified: false` fixes from commit 90d8bb29; both now `verified: true` (Limitless page read on 2026-12-18: name "Haute Couture Patch★Work" and trait {Celestial Dragons} agree with the fixes; `npm run cards:update` applied them). The other 22 were `verified: true` already, with no text or [Trigger] difference found against the audit's Limitless comparison.

- **Scripted (21)**: OP05-088, 089, 090, 091, 092, 093, 094, 095, 096, 097, 099, 101, 102, 103, 104, 105, 106, 109, 112, 116, 118.
- **No script needed (1)**: OP05-113 Yama, whose only text is the printed [Blocker] (reminder text included); its override already has `keywords: ["Blocker"]`.
- **Written and tested, parked (2)**: OP05-100 Enel and OP05-111 Hotori. Each script and test passes on its own, but `cards/test/optional-cost.test.ts` (checker in `cards/src/optional-cost.ts`, outside this brief's file list) fails on it, so they are kept out of the tree as `docs/research/OP-05-g4-parked/OP05-100.ts.txt`, `.test.ts.txt` and the same for 111. To bring them in: copy the `.ts.txt` files to `cards/effects/OP-05/OP05-<n>.ts` and `engine/test/cards/OP05-<n>.test.ts`, apply the checker fix below, run `npm run cards:effects-index`.
  - OP05-100: the replacement text is "If this Character would leave the field ...", and `unitFor` finds a replacement unit only with `/would (?:be|take)|cannot be K\.O\.'d/`. Fix: add `|leave` to that regex (no other card says "would leave the field").
  - OP05-111: the text "You may play 1 [Kotori] from your hand:" is a cost clause, and no `Cost` shape plays a card, so the checker wants a script `cost`. The script models it as a `may` play with `ifDid` (audit R13). Fix: an exemption in the checker for a `may` step whose first action is a `play` (or a `play` cost primitive).

Test notes: p1 positions use `mk` of `helpers-a09g1.ts`; vanilla Purple opposing Characters are `V.c1` to `V.c7`; black vanillas by cost: OP02-097 (1), OP03-084 (2), OP03-087 (3), OP03-082 (4), OP03-085 (5), EB01-041 (6), OP18-090 (7); {Celestial Dragons}: OP13-085 (cost 2); {Dressrosa}: OP15-049; [Holly] OP05-110. OP05-100's test plants OP01-047's [On Play] with `withAbilities` since OP01-047 is not scripted yet.

## Readings

- **OP05-088 Mansherry** "[Activate: Main] (1) You may rest this Character and place 2 cards from your trash at the bottom of your deck in any order: Add up to 1 black Character card with a cost of 3 to 5 from your trash to your hand." Costs `restDon 1`, `restSelf` and a trash-to-bottom `move` of exactly 2 any cards (you order them); not offered with fewer than 2 trash cards or no active DON!!. The target is chosen after the cost, from the trash as it then is (the two placed cards are gone). "Up to 1": the cost stays paid if nothing is added. No `costOptional` (a Character [Activate: Main], optional-cost rule).
- **OP05-089 Saint Mjosgard** "...rest this Character and 1 of your Characters: Add up to 1 black Character card with a cost of 1 from your trash to your hand." The second rest is another active Character, never the Leader (R9); with no other active Character the ability is not offered; a lone candidate is taken without a pick.
- **OP05-090 Riku Doldo III** "[Blocker] [On Play] / [On K.O.] Up to 1 of your {Dressrosa} type Characters gains +2000 power during this turn." One ability on both timings; Riku is a {Dressrosa} Character and may boost himself on play; on K.O. he is gone, so only others.
- **OP05-091 Rebecca** "[On Play] Add up to 1 black Character card with a cost of 3 to 7 other than [Rebecca] from your trash to your hand. Then, play up to 1 black Character card with a cost of 3 or less from your hand rested." Two steps; the hand is read after the add, so the card just added may be played (Q34); the play is rested; both are "up to 1".
- **OP05-092 Saint Rosward** "[Your Turn] If the only Characters on your field are {Celestial Dragons} type Characters, give all of your opponent's Characters −6 cost." A permanent with `yourTurn`, at least one Character and none that is not {Celestial Dragons} (R17: Rosward itself counts, so it holds alone); read continuously, so playing another type switches it off at once (Q35).
- **OP05-093 Rob Lucci** "[On Play] You may place 3 cards from your trash at the bottom of your deck in any order: K.O. up to 1 of your opponent's Characters with a cost of 2 or less and up to 1 of your opponent's Characters with a cost of 1 or less." One optional cost; two K.O. picks, the second excluding the card the first chose (`not ref`, as OP18-064); a single cost-1 Character is K.O.'d once.
- **OP05-094 Haute Couture Patch★Work** "[Main] Give up to 1 of your opponent's Characters −3 cost during this turn. Then, up to 1 of your opponent's Characters with a cost of 0 will not become active in the next Refresh Phase. [Trigger] Draw 2 cards and trash 1 card from your hand." The cost-0 pick is read after the −3, so the same card may be both (R14); an active cost-0 Character may be chosen; it is the opponent's next Refresh Phase only; when no cost-0 Character exists the second pick is not asked.
- **OP05-095 Dragon Claw** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, if you have 15 or more cards in your trash, K.O. up to 1 of your opponent's Characters with a cost of 4 or less." Duration `battle`; the Event is already in the trash when the count is read, so 14 other cards suffice (Q36).
- **OP05-096 I Bid 500 Million!!** "[Main] Choose one: K.O. / Return to the owner's hand / Place at the top or bottom of their Life cards face-up (each: up to 1 opposing Character with a cost of 1 or less). Then, if you have a {Celestial Dragons} type Character, draw 1 card. [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 6 or less, or return it to the owner's hand." A `chooseOne`, then the draw whether or not the mode did anything (R15). The [Trigger] selects the Character first (bound `target`), then chooses K.O. or return; the mode is not asked if nobody was chosen. You choose the end of their Life.
- **OP05-097 Mary Geoise** "[Your Turn] The cost of playing {Celestial Dragons} type Character cards with a cost of 2 or more from your hand will be reduced by 1." A `playCost` −1 permanent (OP18-097 shape) with `yourTurn`; the printed cost is read before the reduction; only plays from the hand by the rules; an opponent's Mary Geoise does not help you.
- **OP05-099 Amazon** "[On Your Opponent's Attack] You may rest this Character: Your opponent may trash 1 card from the top of their Life cards. If they do not, give up to 1 of your opponent's Leader or Character cards −2000 power during this turn." OP15-059's shape: the opponent chooses the mode, you choose the −2000 target; with no Life they cannot trash one, so the −2000 happens with no question (R10). The trashed Life card is not damage (no [Trigger]).
- **OP05-101 Ohm** "If you have 2 or less Life cards, this Character gains +1000 power. [On Play] Look at 5 cards ...; reveal up to 1 [Holly] and add it to your hand. Then, place the rest at the bottom of your deck in any order and play up to 1 [Holly] from your hand." The play does not depend on the reveal (Q44); both are "up to 1" and the play is asked even with no [Holly] in hand (no hidden gate).
- **OP05-102 Gedatsu, OP05-116 Hino Bird Zap** "K.O. up to 1 of your opponent's Characters with a cost equal to or less than the number of your opponent's Life cards." Current cost against the opponent's Life count at resolution (OP15-102's `{ life: 'opponent' }`); with 0 Life nothing can be chosen. Hino Bird Zap's [Trigger] activates its own [Main] (`activate` `main` of `self`).
- **OP05-103 Kotori** "[On Play] If you have [Hotori], K.O. ...": a Character named Hotori on your field; one in the hand does not count (R11). Ability-level condition, so no prompt without it.
- **OP05-104 Conis** "[On Play] You may place 1 of your Stages at the bottom of your deck: Draw 1 card and trash 1 card from your hand." A `move` cost from `stage` (own Stage only); no Stage, no offer; the trash is exactly 1 and may be the drawn card.
- **OP05-105 Satori** (no effect text) "[Trigger] You may trash 1 card from your hand: Play this card." Trigger-only (OP05-115's cost shape); it has no other effect, and the empty effect line is as printed.
- **OP05-106 Shura** "[On Play] Look at 5 ...; reveal up to 1 {Sky Island} type card other than [Shura] and add it to your hand. Then, place the rest at the bottom ... [Trigger] Play this card." The type is the exact {Sky Island}; Shura is excluded by name.
- **OP05-109 Pagaya** "[Once Per Turn] When a [Trigger] activates, draw 2 cards and trash 2 cards from your hand." `triggerActivated` by `any` (R12, Q46): either player's [Trigger], on either turn; it resolves after the [Trigger]; draw 2 and trash exactly 2 (a drawn card may be trashed); once per turn; only while on the field.
- **OP05-112 Captain McKinley** "[Blocker] [On K.O.] Play up to 1 {Sky Island} type Character card with a cost of 1 from your hand." Exact type and base cost 1; no hand-gated prompt.
- **OP05-118 Kaido** "[On Play] Draw 4 cards if your opponent has 3 or less Life cards." An effect `if` on the opponent's Life (public), 0 Life included.
- **OP05-113 Yama**: only [Blocker]; no script (the override carries the keyword).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 34 | OP05-091 | engine/test/cards/OP05-091.test.ts | the card just added may be the one played (Q&A OP05 Q34) |
| 35 | OP05-092 | engine/test/cards/OP05-092.test.ts | a Character that is not {Celestial Dragons} turns it off (Q&A OP05 Q35) |
| 36 | OP05-095 | engine/test/cards/OP05-095.test.ts | with 14 cards the Event itself makes 15 (Q&A OP05 Q36) |
| 39 | OP05-098 (Shura OP05-106) | engine/test/qa/qa_op05.test.ts | Q39 (existing); engine/test/cards/OP05-106.test.ts "[Trigger] plays this card, and its [On Play] then runs" |
| 41 | OP05-100 | parked: OP05-100.test.ts.txt | your own effects too: the cost of OP01-047 Trafalgar Law ... (an own effect that would remove Enel is replaced) |
| 42 | OP05-100 | parked: OP05-100.test.ts.txt | your own effects too: the cost of OP01-047 Trafalgar Law ... (Q&A OP05 Q42) |
| 43 | OP05-100 | parked: OP05-100.test.ts.txt | [Rush] is not negated by a [Monkey.D.Luffy] Character (Q&A OP05 Q43) |
| 44 | OP05-101 | engine/test/cards/OP05-101.test.ts | with no [Holly] among the 5 cards a [Holly] in the hand can still be played (Q&A OP05 Q44) |
| 46 | OP05-109 | engine/test/cards/OP05-109.test.ts | the opponent's [Trigger] counts too, on your own turn (Q&A OP05 Q46) |

Q41, Q42 and Q43 (OP05-100) wait for the checker fix above; their tests are written and passing in the parked file.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-05 | OP05-089 | "rest this Character and 1 of your Characters" | another active Character, not the Leader | the Leader may be the second card | engine/test/cards/OP05-089.test.ts |
| OP-05 | OP05-092 | "If the only Characters on your field are {Celestial Dragons} type Characters" | Rosward counts itself, so it holds alone; at least one Character; a Leader does not matter | none found | engine/test/cards/OP05-092.test.ts |
| OP-05 | OP05-094 | "up to 1 ... with a cost of 0 will not become active in the next Refresh Phase" | the opponent's next Refresh Phase; cost read after the −3 (the same card may be both); an active cost-0 Character may be chosen | only a rested Character | engine/test/cards/OP05-094.test.ts |
| OP-05 | OP05-096 | "Then, if you have a {Celestial Dragons} type Character, draw 1 card." | the draw follows any mode, even one that did nothing; the [Trigger]'s "or return it" is one choice | the draw only after a mode that did something | engine/test/cards/OP05-096.test.ts |
| OP-05 | OP05-099 | "Your opponent may trash 1 card from the top of their Life cards. If they do not, ..." | with no Life they cannot trash, so the −2000 applies at once; the opponent chooses the mode, you choose the −2000 target | none found | engine/test/cards/OP05-099.test.ts |
| OP-05 | OP05-100 | "If there is a [Monkey.D.Luffy] Character, this effect is negated." | a Luffy Character on either field, read when the replacement would apply (parked) | your field only | docs/research/OP-05-g4-parked/OP05-100.test.ts.txt |
| OP-05 | OP05-103 | "If you have [Hotori]" | a Character named Hotori on your field | a Hotori in the hand counts | engine/test/cards/OP05-103.test.ts |
| OP-05 | OP05-109 | "When a [Trigger] activates" | either player's [Trigger], either turn; draws and trashes even when the [Trigger] did nothing; resolves after it | none found | engine/test/cards/OP05-109.test.ts |
| OP-05 | OP05-111 | "You may play 1 [Kotori] from your hand:" | a `may` play with `ifDid`; Kotori's [On Play] resolves after Hotori's effect (parked) | Kotori's [On Play] first | docs/research/OP-05-g4-parked/OP05-111.test.ts.txt |
