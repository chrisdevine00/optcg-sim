# OP-02 scripting, group 3: readings

Started: Sat Dec 19 14:31:19 EST 2026. Finished: Sat Dec 19 14:52:01 EST 2026.

Cards: OP02-047, 048, 050, 051, 052, 056, 057, 058, 059, 061, 062, 063, 065, 066, 067, 069, 070, 073, 074 (19 cards, all `verified: true` against the Limitless OP-02 text page read by hand on 2026-12-18 and 2026-12-19; all scripted, none left out). OP02-063 and OP02-065 had `verified: false` name fixes ("Mr.1(Daz.Bonez)", "Mr.3(Galdino)"); the Limitless text page and the official list agree, so both are now verified. Only OP02-050 has a printed keyword ([Blocker]); OP02-065's [Blocker] is printed too (`keywords: ['Blocker']` in its script, as its override). OP02-062's [Double Attack] and OP02-074's [Blocker] are granted by the effect, not printed, so their overrides have no keywords. No engine gap used. No Any-number-in-deck card in this group.

- **OP02-047 Paradise Totsuka** "[Main] Rest up to 1 of your opponent's Characters with a cost of 4 or less. [Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less." Two separate abilities, each "up to 1".
- **OP02-048 Land of Wano** "[Activate: Main] You may trash 1 [Land of Wano] type card from your hand and rest this Stage: Set up to 1 of your DON!! cards as active." Both are costs (trash and rest), as OP04-032; the type is the exact type {Land of Wano}; the DON!! count is an up-to-1 option choice.
- **OP02-050 Inazuma** "If you have 1 or less cards in your hand, this Character gains +2000 power. [Blocker]" A permanent on the hand size, read live (Q34: a Counter played from the hand counts at once).
- **OP02-051 Emporio.Ivankov** "[On Play] Draw card(s) so that you have 3 cards in your hand and then play up to 1 blue [Impel Down] type Character card with a cost of 6 or less from your hand." `draw` of `3 - hand` (nothing at 0 or less, Q36); the draw is mandatory (Q37); the play follows with 3 or more cards too (Q35); the pick is on public facts only and is asked at max 0.
- **OP02-052 Cabaji** "[On Play] If you have [Mohji], draw 2 cards and trash 1 card from your hand." Colon-less "If": an effect `if` (DECISIONS 2026-11-24) on a [Mohji] Character.
- **OP02-056 Donquixote Doflamingo** "[On Play] Look at 3 cards from the top of your deck and place them at the top or bottom of the deck in any order. [DON!! x1] [When Attacking] You may trash 1 card from your hand: Place up to 1 of your opponent's Characters with a cost of 1 or less at the bottom of the owner's deck." `topOrBottomAnyOrder` with no take; `donGiven: 1`; the hand trash is the optional cost.
- **OP02-057 Bartholomew Kuma** "[On Play] Look at 2 cards ...; reveal up to 1 [The Seven Warlords of the Sea] type card and add it to your hand. Then, place the rest at the top or bottom of the deck in any order." As OP07-046 with the type filter; "up to 1" may take nothing.
- **OP02-058 Buggy** "[On Play] Look at 5 cards ...; reveal up to 1 blue [Impel Down] type card other than [Buggy] and add it to your hand. Then, place the rest at the bottom of your deck in any order." Filter: blue, type, not name Buggy (any category), as OP16-064.
- **OP02-059 Boa Hancock** "[When Attacking] Draw 1 card and trash 1 card from your hand. Then, trash up to 3 cards from your hand." Mandatory draw and trash, then a `trashFromHand` up to 3 (0 to 3, Q38).
- **OP02-061 Morley** "[When Attacking] If you have 1 or less cards in your hand, your opponent cannot activate the [Blocker] of any Character with a cost of 5 or less during this battle." Colon-less "If": an effect `if`; the bar is a `restrict` `cannotActivateBlocker` over opposing [Blocker] Characters with cost 5 or less, read when it resolves (M6b-Q12, OP01-120).
- **OP02-062 Monkey.D.Luffy** "[On Play] / [When Attacking] You may trash 2 cards from your hand: Return up to 1 Character with a cost of 4 or less to the owner's hand. Then, this Character gains [Double Attack] during this turn." One ability on both timings; cost trash exactly 2; either side's Character (Q39); [Double Attack] is granted even when nobody is returned (Q41); without 2 cards the cost cannot be paid (Q40).
- **OP02-063 Mr.1(Daz.Bonez)** "[On Play] Add up to 1 blue Event card with a cost of 1 from your trash to your hand." Cost exactly 1 (Q42), as OP17-052 with 1 for 0. No script elsewhere filters on this name, so there is no name test beyond the override.
- **OP02-065 Mr.3(Galdino)** "[Blocker] [End of Your Turn] You may trash 1 card from your hand: Set this Character as active." As ST11-002; payable while active (Q46). With its full name it now satisfies OP16-040's "[Mr.3(Galdino)]" (a test in its file).
- **OP02-066 Impel Down All Stars** "[Main] You may trash 2 cards from your hand: If your Leader has the [Impel Down] type, draw up to 2 cards. [Trigger] Draw 2 cards." `costOptional`, cost exactly 2; the Leader check is an effect `if` after the colon (the cost is paid with any Leader, Q48); "up to 2" is a `chooseNumber` 0 to 2 then `draw` `chosen`.
- **OP02-067 Arabesque Brick Fist** "[Main] Return up to 1 Character with a cost of 4 or less to the owner's hand. [Trigger] Activate this card's [Main] effect." Either side (Q49); the Trigger as OP03-074.
- **OP02-069 DEATH WINK** "[Counter] Up to 1 of your Leader or Character cards gains +6000 power during this battle. Then, draw cards so that you have 2 cards in your hand. [Trigger] Return up to 1 Character with a cost of 7 or less to the owner's hand." The draw is read after the Counter left the hand (Q52); nothing is trashed with 3 or more cards (Q53); the Trigger takes either side (Q54).
- **OP02-070 New Kama Land** "[Activate: Main] You may rest this Stage: If your Leader is [Emporio.Ivankov], draw 1 card and trash 1 card from your hand. Then, trash up to 3 cards from your hand." As OP03-075: the Leader check follows the cost colon, so the Stage is rested and nothing else happens with another Leader (Q56); "up to 3" is 0 to 3 (Q55).
- **OP02-073 Little Sadi** "[On Play] Play up to 1 [Jailer Beast] type Character card from your hand." As OP13-074: any cost, free; the pick is on the type, asked at max 0.
- **OP02-074 Saldeath** "Your [Blugori] gains [Blocker]." A permanent grant to all your Characters named [Blugori] (R20).

Test notes: OP02-049 (Emporio.Ivankov Leader, no script) is the {Impel Down} / [Emporio.Ivankov] Leader in the OP02-066 and OP02-070 tests. OP02-060 (blue [Mohji] vanilla) is the [Mohji] in OP02-052 and the default deck card. OP02-084 (Blugori) is `V.c1`. One stand-in test changed: `engine/test/independent/cards/op16/OP16-040.test.ts` used OP02-065 as the short-named "Mr.3" (not [Mr.3(Galdino)]); with the full name now on OP02-065 it uses OP01-085 Mr.3 instead.

No engine bugs found. Q47 (OP02-065, a card drawn by OP02-049's [End of Your Turn] may be trashed) needs the unscripted OP02-049 and the drawing is not in this group: its test shows that any card in the hand may be chosen for the cost.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 34 | OP02-050 | engine/test/cards/OP02-050.test.ts | a Counter played from the hand during a battle brings the hand to 1 and the +2000 applies at once (Q34) |
| 35 | OP02-051 | engine/test/cards/OP02-051.test.ts | [On Play]: draws until you have 3 cards, then plays a blue {Impel Down} Character with a cost of 6 or less (Q35) |
| 36 | OP02-051 | engine/test/cards/OP02-051.test.ts | with 4 or more cards in hand nothing is drawn and nothing is trashed (Q36) |
| 37 | OP02-051 | engine/test/cards/OP02-051.test.ts | with 0 cards in hand it draws 3 (the draw is mandatory, Q37) |
| 38 | OP02-059 | engine/test/cards/OP02-059.test.ts | "up to 3": may trash 0 cards (Q38) |
| 39 | OP02-062 | engine/test/cards/OP02-062.test.ts | may return your own Character (Q39) |
| 40 | OP02-062 | engine/test/cards/OP02-062.test.ts | with fewer than 2 cards in hand the cost cannot be paid and nothing happens; Luffy is still played (Q40) |
| 41 | OP02-062 | engine/test/cards/OP02-062.test.ts | "up to 1": returning nobody still gives [Double Attack] (Q41) |
| 42 | OP02-063 | engine/test/cards/OP02-063.test.ts | [On Play]: adds a blue Event with a cost of exactly 1 from the trash to the hand (Q42) |
| 46 | OP02-065 | engine/test/cards/OP02-065.test.ts | while active the cost can still be paid and nothing else happens (Q46) |
| 47 | OP02-065 | engine/test/cards/OP02-065.test.ts | any card in the hand can be chosen for the cost, a card drawn earlier this turn included (Q47) |
| 48 | OP02-066 | engine/test/cards/OP02-066.test.ts | with a Leader that is not {Impel Down} the cost can still be paid but nothing is drawn (Q48) |
| 49 | OP02-067 | engine/test/cards/OP02-067.test.ts | may return your own Character (Q49) |
| 52 | OP02-069 | engine/test/cards/OP02-069.test.ts | [Counter]: +6000 power during this battle, then draws so that you have 2 cards (Q52: this card has left the hand) |
| 53 | OP02-069 | engine/test/cards/OP02-069.test.ts | with 3 or more cards in hand nothing is drawn and nothing is trashed (Q53) |
| 54 | OP02-069 | engine/test/cards/OP02-069.test.ts | [Trigger]: returns up to 1 Character with a cost of 7 or less (your own too, Q54) |
| 55 | OP02-070 | engine/test/cards/OP02-070.test.ts | "up to 3": may trash 0 cards (Q55) |
| 56 | OP02-070 | engine/test/cards/OP02-070.test.ts | with another Leader the Stage is rested but nothing is drawn or trashed (Q56) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-02 | OP02-056 Donquixote Doflamingo and OP02-057 Bartholomew Kuma (audit R10) | "place them at the top or bottom of the deck in any order" | The engine's `topOrBottomAnyOrder`: you choose top or bottom once and all the cards go to that end, in an order you choose (QA-OP17 OP17-050 practice) | Each card to its own end | engine/test/cards/OP02-056.test.ts, engine/test/cards/OP02-057.test.ts |
| OP-02 | OP02-061 Morley (audit R11) | "cannot activate the [Blocker] of any Character with a cost of 5 or less during this battle" | The cost is read when [When Attacking] resolves (M6b-Q12) | Read when the block is declared | engine/test/cards/OP02-061.test.ts |
| OP-02 | OP02-066 Impel Down All Stars (audit R13) | "draw up to 2 cards" | You pick 0, 1 or 2 (`chooseNumber`) | None | engine/test/cards/OP02-066.test.ts |
| OP-02 | OP02-051 Emporio.Ivankov (audit R19) | "Draw card(s) so that you have 3 cards" | Draws what is there when the deck is short; the play follows | None | engine/test/cards/OP02-051.test.ts |
| OP-02 | OP02-074 Saldeath (audit R20) | "Your [Blugori] gains [Blocker]." | Every [Blugori] Character of yours, while Saldeath is on the field | One chosen [Blugori] | engine/test/cards/OP02-074.test.ts |
| OP-02 | OP02-070 New Kama Land | "If your Leader is [Emporio.Ivankov], draw 1 card and trash 1 card from your hand. Then, trash up to 3 cards" | The "Then" trash is inside the Leader condition (Q56: nothing happens with another Leader) | The trash up to 3 runs whatever the Leader | engine/test/cards/OP02-070.test.ts |
| OP-02 | OP02-052 Cabaji and OP02-061 Morley | "[On Play] If you have [Mohji], draw 2 ..." / "[When Attacking] If you have 1 or less cards ..." | Colon-less "If" is an effect condition, not an activation condition (DECISIONS 2026-11-24) | An ability condition (no difference for these timings: neither has Once Per Turn) | engine/test/cards/OP02-052.test.ts, engine/test/cards/OP02-061.test.ts |
