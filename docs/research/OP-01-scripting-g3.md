# OP-01 scripting, group 3 of 4: readings

Started: Sat Dec 19 16:56:30 EST 2026. Finished: see the last line of this file.

Cards: OP01-046, 047, 048, 049, 050, 051, 052, 054, 056, 057, 058, 059, 064, 067, 068, 069, 070, 071, 072, 073 (20 cards, all `verified: true` against Limitless's OP-01 text page; none left unscripted). OP01-049's override (text fix, "type Character card") was already verified. Keywords added by override: [Blocker] on OP01-047, -050, -073 and [Banish] on OP01-067 (the data had none). No engine primitive was missing; no engine bug found.

One line per reading, with the card text.

- **OP01-046 Denjiro** "[DON!! x1] [When Attacking] If your Leader is [Kouzuki Oden], set up to 2 of your DON!! cards as active." No colon: an effect `if` on the Leader's name; only cost-area DON!! (OP04-019); Q31: attackable with another Leader, nothing happens.
- **OP01-047 Trafalgar Law** "[Blocker] [On Play] You may return 1 Character to your hand: Play up to 1 Character card with a cost of 3 or less from your hand." (R12) cost `move` of exactly 1 of your Characters to hand (Law included); the play may take the returned card (Q32); asked on public facts.
- **OP01-048 Nekomamushi** "[On Play] Rest up to 1 of your opponent's Characters with a cost of 3 or less." Characters only; current cost.
- **OP01-049 Bepo** "[DON!! x1] [When Attacking] Play up to 1 {Heart Pirates} type Character card other than [Bepo] with a cost of 4 or less from your hand." `not name Bepo`; Q33: with 5 Characters Bepo may be the one trashed and the battle ends.
- **OP01-050 Penguin** "[Blocker] [On Play] If you don't have [Shachi], play up to 1 [Shachi] from your hand." (R11) `none` over your Characters with the exact name; [Shachi & Penguin] is another name (Q100).
- **OP01-051 Eustass"Captain"Kid** "[DON!! x1] [Opponent's Turn] If this Character is rested, your opponent cannot attack any card other than the Character [Eustass"Captain"Kid]. [Activate: Main] [Once Per Turn] You may rest this Character: Play up to 1 Character card with a cost of 3 or less from your hand." (R22) `lockAttackTarget` as P-067, read at each attack, any Kid is a legal target (Q35), the Leader cannot be attacked; the rest cost can be paid the turn it is played (Q34) and with nothing to play (Q36).
- **OP01-052 Raizo** "[When Attacking] [Once Per Turn] If you have 2 or more rested Characters, draw 1 card." Colon-less If: effect `if`, Once Per Turn spent regardless; the attacker counts (Q37).
- **OP01-054 X.Drake** "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less." As OP03-029.
- **OP01-056 Demon Face** "[Main] K.O. up to 2 of your opponent's rested Characters with a cost of 5 or less." As OP06-040 (no [Trigger] on this card).
- **OP01-057 Paradise Waterfall** "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, set up to 1 of your Characters as active. [Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less." As EB04-020: "Then" is independent of the power step; Q40 the attack goes on, Q41 no [Blocker] after the Block Step.
- **OP01-058 Punk Gibson** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, rest up to 1 of your opponent's Characters with a cost of 4 or less. [Trigger] Rest up to 1 of your opponent's Characters." As OP11-039.
- **OP01-059 BE-BENG!!** "[Main] You may trash 1 {Land of Wano} type card from your hand: Set up to 1 of your {Land of Wano} type Character cards with a cost of 3 or less as active." Optional cost (`costOptional`), any category of {Land of Wano} card; the Character set active may attack again (Q42).
- **OP01-064 Alvida** "[DON!! x1] [When Attacking] You may trash 1 card from your hand: Return up to 1 of your opponent's Characters with a cost of 3 or less to the owner's hand." As OP02-098's form; Q53: the returned card's Counter is usable in that battle.
- **OP01-067 Crocodile** "[Banish] [DON!! x1] Give blue Events in your hand −1 cost." (R13) a `playCost` permanent of -1 over blue Events in hand, floored at 0 (Q54).
- **OP01-068 Gecko Moria** "[Your Turn] This Character gains [Double Attack] if you have 5 or more cards in your hand." A permanent with `yourTurn` and a hand count of 5 or more granting Double Attack (OP11-058, OP13-009).
- **OP01-069 Caesar Clown** "[On K.O.] Play up to 1 [Smiley] from your deck, then shuffle your deck." The deck is shuffled whether or not a [Smiley] was played (OP02-030).
- **OP01-070 Dracule Mihawk** "[On Play] Place up to 1 Character with a cost of 7 or less at the bottom of the owner's deck." `owner: any` (OP05-051); Q55: your own too.
- **OP01-071 Jinbe** "[On Play] Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck. [Trigger] Play this card." As OP06-046; Q56: your own too.
- **OP01-072 Smiley** "[DON!! x1] [Your Turn] This Character gains +1000 power for every card in your hand." A permanent `mul [hand, 1000]` read continuously (Q57); the given DON!! adds its own +1000.
- **OP01-073 Donquixote Doflamingo** "[Blocker] [On Play] Look at 5 cards from the top of your deck and place them at the top or bottom of the deck in any order." (R14) `topOrBottomAnyOrder` (OP05-055): all to one end (Q58); fewer than 5 cards: all of them (Q59).

## Stand-ins

(See the report; the tests that name these cards are listed below once checked.)

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q31 | OP01-046 | engine/test/cards/OP01-046.test.ts | QA-OP01 Q31: with another Leader it can attack and nothing happens |
| Q32 | OP01-047 | engine/test/cards/OP01-047.test.ts | QA-OP01 Q32: the Character returned by the cost can be the one played |
| Q33 | OP01-049 | engine/test/cards/OP01-049.test.ts | QA-OP01 Q33: with 5 Characters Bepo may be trashed for the new one and the battle ends |
| Q34 | OP01-051 | engine/test/cards/OP01-051.test.ts | QA-OP01 Q34: can be activated the turn it is played |
| Q35 | OP01-051 | engine/test/cards/OP01-051.test.ts | QA-OP01 Q35: with 2 of them on the field (both rested) the opponent may attack either |
| Q36 | OP01-051 | engine/test/cards/OP01-051.test.ts | QA-OP01 Q36: usable with no Character of cost 3 or less in hand: the cost is paid, nothing is played |
| Q37 | OP01-052 | engine/test/cards/OP01-052.test.ts | QA-OP01 Q37: the attacking Raizo (rested by the attack) counts: 1 other rested Character is enough |
| Q40 | OP01-057 | engine/test/cards/OP01-057.test.ts | QA-OP01 Q40: setting the attacked Character active does not invalidate the attack |
| Q41 | OP01-057 | engine/test/cards/OP01-057.test.ts | QA-OP01 Q41: a [Blocker] set active by it cannot block (the Block Step is over) |
| Q42 | OP01-059 | engine/test/cards/OP01-059.test.ts | QA-OP01 Q42: the Character set active may attack again |
| Q53 | OP01-064 | engine/test/cards/OP01-064.test.ts | QA-OP01 Q53: the returned Character card can be used for its Counter in that battle |
| Q54 | OP01-067 | engine/test/cards/OP01-067.test.ts | QA-OP01 Q54: with several of them the cost never goes below 0 |
| Q55 | OP01-070 | engine/test/cards/OP01-070.test.ts | QA-OP01 Q55: it can place your own Character; Mihawk himself (cost 9) cannot be chosen |
| Q56 | OP01-071 | engine/test/cards/OP01-071.test.ts | QA-OP01 Q56: it can place your own Character |
| Q57 | OP01-072 | engine/test/cards/OP01-072.test.ts | QA-OP01 Q57: read continuously: the power follows the hand size as it changes |
| Q58 | OP01-073 | engine/test/cards/OP01-073.test.ts | QA-OP01 Q58: all 5 go to the bottom together (never 1 on top and 4 below) |
| Q59 | OP01-073 | engine/test/cards/OP01-073.test.ts | QA-OP01 Q59: with 4 or fewer cards in the deck it looks at all of them |
| Q100 | OP01-050 | engine/test/cards/OP01-050.test.ts | QA-OP01 Q100: [Shachi & Penguin] is another name: it does not count as [Shachi] and cannot be played |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-01 | OP01-047 Trafalgar Law | "You may return 1 Character to your hand:" | One of your own Characters, Law himself included (R12) | Law excluded | engine/test/cards/OP01-047.test.ts |
| OP-01 | OP01-051 Eustass"Captain"Kid | "your opponent cannot attack any card other than the Character [Eustass"Captain"Kid]" | Read at each attack declaration; your Leader cannot be attacked while it holds (R22) | none | engine/test/cards/OP01-051.test.ts |
| OP-01 | OP01-057 Paradise Waterfall | "Then, set up to 1 of your Characters as active." | Independent of the +2000: with nobody chosen for it the set-active still happens | The "Then" needs the +2000 to have been given | engine/test/cards/OP01-057.test.ts |
| OP-01 | OP01-058 Punk Gibson | "Then, rest up to 1 of your opponent's Characters with a cost of 4 or less." | Independent of the +4000 | The "Then" needs the +4000 to have been given | engine/test/cards/OP01-058.test.ts |
| OP-01 | OP01-059 BE-BENG!! | "You may trash 1 {Land of Wano} type card from your hand:" | Any {Land of Wano} card (Character, Event or Stage) pays the cost | Characters only | engine/test/cards/OP01-059.test.ts |
| OP-01 | OP01-067 Crocodile | "Give blue Events in your hand −1 cost." | The cost to activate those Events is 1 less, floored at 0 (R13) | A real cost change of the hand cards | engine/test/cards/OP01-067.test.ts |
| OP-01 | OP01-068 Gecko Moria | "This Character gains [Double Attack] if you have 5 or more cards in your hand." | Read continuously on your turn, so the hand size when damage is dealt counts | Fixed when the attack is declared | engine/test/cards/OP01-068.test.ts |

Finished: Sat Dec 19 17:41:56 EST 2026
