# ST-01 to ST-09 scripting, group 5 of 6: late ST-07, ST-08, early ST-09

Started: Sat Dec 19 19:19:31 EST 2026. Finished: Sat Dec 19 20:44:31 EST 2026.

Cards (20): ST08-001, ST09-001, ST07-009, ST07-010, ST07-011, ST07-013, ST07-015, ST07-016, ST07-017, ST08-002, ST08-004, ST08-005, ST08-006, ST08-007, ST08-008, ST08-009, ST08-013, ST08-014, ST08-015, ST09-002.

Scripted (20): every card. None is keyword-only. Overrides: 17 new (`verified: true`, the official list series 569007, 569008 and 569009 read by hand with a web reader on 2026-12-19, text, [Trigger] and keywords of every card match the data; ST08-006 and ST08-007 list `keywords: ['Blocker']`); ST07-009, ST07-016 and ST08-013 keep their audit overrides. `npm run cards:update` (no refresh) was run for the keywords; the only data changes are the three sets' `verified` flags and the two [Blocker] keywords. ST08-007 and ST08-008 have the exact text of OP07-008 and OP02-106 and are scripted as their own cards (a copy, own `textHash`).

## Readings

- **ST08-001 Monkey.D.Luffy (Leader)** "[Your Turn] When a Character is K.O.'d, give up to 1 rested DON!! card to this Leader." `koed` with `owner: 'any'`, a Character of either player, by battle or effect, on your turn only; one event per Character (Q1), no [Once Per Turn]. "Up to 1" is asked as a pick of the Leader at max 1 (min 0); with no rested DON!! nothing is asked. Stand-in note: see the Stand-ins section.
- **ST09-001 Yamato (Leader)** "[DON!! x1] [Opponent's Turn] If you have 2 or less Life cards, this Leader gains +1000 power." A permanent with `donGiven 1`, `opponentsTurn` and `life <= 2`, read live (Q1: after the first damage of a Double Attack the power is 6000 and the second damage is still processed).
- **ST07-009 Charlotte Mont-d'or** "[Activate: Main] You may rest this Character and add 1 card from the top or bottom of your Life cards to your hand: K.O. up to 1 ... cost of 3 or less." One cost list (`restSelf` + `lifeToHand topOrBottom`), as OP03-110; the K.O. is "up to 1". [Trigger] "You may trash 1 card from your hand: Play this card" as OP03-110.
- **ST07-010 Charlotte Linlin** "[On Play] Your opponent chooses one: ..." `chooseOne` with `chooser: 'opponent'`; mode 1 `move` the top of the opponent's Life to the trash, mode 2 `move` the top of your deck to the top of your Life (Q4, Q5, Q6). Either mode may be chosen when it does nothing (as EB01-052).
- **ST07-011 Zeus / ST07-013 Prometheus** "[Activate: Main] You may rest this Character: Up to 1 of your [Charlotte Linlin] cards gains [Banish] / [Double Attack] during this turn." Targets `['leader', 'characters']` named Charlotte Linlin (Q7, Q8, as OP03-117); [Trigger] play this card. The reminder text is not a printed keyword, so `keywords` is empty.
- **ST07-015 Soul Pocus** "[Main] Your opponent chooses one: ..." as ST07-010 (Q9 to Q11); [Trigger] `activate` of its own `main` (Q12).
- **ST07-016 Power Mochi** "[Counter] Look at up to 1 card from the top of your or your opponent's Life cards, and place it at the top or bottom of the Life cards. Then, up to 1 of your Leader or Character cards gains +2000 power during this battle." `lookAtLife` (owner any) then `power` battle, the +2000 independent of the look (as OP03-099, QA-OP03 Q41). [Trigger] (patched in the audit): draw 1, then the same look.
- **ST07-017 Queen Mama Chanter (Stage)** "[Activate: Main] You may rest this Stage and add 1 card from the top or bottom of your Life cards to your hand: Add up to 1 of your Characters with a cost of 3 to the top of the owner's Life cards face-up." EB02-057's move with owner `you`, `to: life top faceUp`; current cost exactly 3 (Q14), "up to 1" may take none (Q13), not from hand (Q15). Audit R11.
- **ST08-002 Uta** "This Character cannot be K.O.'d in battle by Leaders. [Activate: Main] You may rest this Character: Give up to 1 ... -2 cost during this turn." `cannotBeKOd` cause battle by `category: ['Leader']` (P-054's form); the cost reduction as OP08-082 without the DON!! cost.
- **ST08-004 Koby** "[Activate: Main] You may rest this Character: K.O. up to 1 ... cost of 2 or less." As EB01-016.
- **ST08-005 Shanks** "[On Play] You may trash 1 card from your hand: K.O. all Characters with a cost of 1 or less." Cost: a hand trash of exactly 1 (not offered with no other card), then `ko` with owner `any` and no pick (Q2: yours too, no choice). Shanks has cost 9 and stays.
- **ST08-006 Shirahoshi** "[Blocker] [On Play] Give up to 1 ... -4 cost during this turn." As ST06-008. **ST08-007 Nefeltari Vivi** "[Blocker]; [Trigger] Play this card." As OP07-008. **ST08-008 Higuma** "[On Play] ... -2 cost" as OP02-106.
- **ST08-009 Makino** "[On Play] If there is a Character with a cost of 0, draw 1 card." A Character of either player (owner `any`), current cost, read when the effect resolves. Reading row below. No printed Character has a cost of 0, so the tests make one with ST08-008 (-2 cost).
- **ST08-013 Mr.2.Bon.Kurei(Bentham)** "[DON!! x1] At the end of a battle in which this Character battles your opponent's Character, you may K.O. the opponent's Character you battled with. If you do, K.O. this Character." `battleEnded` with `battledWith` a Character, `donGiven 1`, `may` K.O. the `lki: 'subject'` (label on the K.O.), `ifDid` K.O. self. Q3: not when it lost and is in the trash. Audit R6; see the engine note below.
- **ST08-014 Gum-Gum Bell** "[Main] You may add 1 card from the top of your Life cards to your hand: ... -7 cost ..." `costOptional` with `lifeToHand top 1` (as OP17-101's cost); [Trigger] a move of up to 1 black Character with cost <= 2 from the trash to the hand.
- **ST08-015 Gum-Gum Pistol** "[Main] K.O. up to 1 ... cost of 2 or less. [Trigger] Draw 1 card." As EB01-049.
- **ST09-002 Uzuki Tempura** "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 2 or less and add this card to your hand." OP12-109's form: the add is not conditioned on the rest and is not optional (Q2).

## Engine note (not fixed, no engine edits)

- **ST08-013 "If you do" and protection.** The engine sets the "did" flag (`acted`, `engine/src/effects/run.ts` around line 1692) as soon as a K.O. target is chosen, before the K.O. may be stopped. When the opponent's Character cannot be K.O.'d by effects, Bentham is still K.O.'d. The comprehensive rules read "if you do" as "if the K.O. happened"; the audit's R6 reading says the protected case stops both. Tests do not pin this case. The same flag governs every "K.O. ... If you do" card.

## Q&A coverage

The question text is in `qa_st-07.txt`, `qa_st-08.txt` and `qa_st-09.txt`; the ledger numbers are used.

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-ST07 Q4 | ST07-010 | engine/test/cards/ST07-010.test.ts | Q4: choosing the trash mode trashes the top card of the activating player's opponent's Life |
| QA-ST07 Q5 | ST07-010 | engine/test/cards/ST07-010.test.ts | Q5: choosing the add mode puts the top card of the activating player's deck on top of that player's Life |
| QA-ST07 Q6 | ST07-010 | engine/test/cards/ST07-010.test.ts | Q6: the trash mode may be chosen when the opponent has 0 Life cards; nothing happens |
| QA-ST07 Q7 | ST07-011 | engine/test/cards/ST07-011.test.ts | Q7: your Leader [Charlotte Linlin] and your Character [Charlotte Linlin] are both candidates; other cards are not |
| QA-ST07 Q8 | ST07-013 | engine/test/cards/ST07-013.test.ts | Q8: your Leader [Charlotte Linlin] and your Character [Charlotte Linlin] are both candidates; other cards are not |
| QA-ST07 Q9 | ST07-015 | engine/test/cards/ST07-015.test.ts | Q9: the trash mode trashes the top Life card of the player who did not activate it |
| QA-ST07 Q10 | ST07-015 | engine/test/cards/ST07-015.test.ts | Q10: the add mode adds the top card of the activating player's deck to the top of that player's Life |
| QA-ST07 Q11 | ST07-015 | engine/test/cards/ST07-015.test.ts | Q11: the trash mode may be chosen when the opponent has 0 Life cards; nothing happens |
| QA-ST07 Q12 | ST07-015 | engine/test/cards/ST07-015.test.ts | Q12: with a Double Attack the Life card is added before the second damage is processed |
| QA-ST07 Q13 | ST07-017 | engine/test/cards/ST07-017.test.ts | Q13: may choose no Character; the Stage is rested and the Life card is added to the hand anyway |
| QA-ST07 Q14 | ST07-017 | engine/test/cards/ST07-017.test.ts | Q14: only a cost of exactly 3 is a candidate (cost 2 and 4 are not) |
| QA-ST07 Q15 | ST07-017 | engine/test/cards/ST07-017.test.ts | Q15: a cost 3 Character card in the hand cannot be added |
| QA-ST08 Q1 | ST08-001 | engine/test/cards/ST08-001.test.ts | Q1: two Characters K.O.'d at the same time give two DON!! |
| QA-ST08 Q2 | ST08-005 | engine/test/cards/ST08-005.test.ts | Q2: it K.O.s your own Characters with a cost of 1 or less too, with no choice |
| QA-ST08 Q3 | ST08-013 | engine/test/cards/ST08-013.test.ts | Q3: when Bentham lost the battle and is in the trash the effect cannot be used |
| QA-ST09 Q1 | ST09-001 | engine/test/cards/ST09-001.test.ts | Q1: after the first damage of a Double Attack leaves 2 Life the power is 6000, and the second damage is still processed |
| QA-ST09 Q2 | ST09-002 | engine/test/cards/ST09-002.test.ts | Q2: adding the card to the hand is not optional: with no candidate it is still added |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| ST-08 | ST08-001 | "When a Character is K.O.'d, give up to 1 rested DON!! card to this Leader" | A Character of either player, by battle or effect, one event per Character (Q1), no [Once Per Turn], your turn only | The opponent's Characters only | engine/test/cards/ST08-001.test.ts |
| ST-08 | ST08-013 | "you may K.O. the opponent's Character you battled with. If you do, K.O. this Character" | The K.O.s are by your effect, on either turn; "if you do" follows the K.O. having been chosen (the engine's flag) | "If you do" only when the K.O. actually happened (a protected Character stops both) | engine/test/cards/ST08-013.test.ts |
| ST-07 | ST07-016 | "Look at up to 1 card ... Then, up to 1 of your Leader or Character cards gains +2000 power" | The +2000 does not depend on the look (as OP03-099, Q41) | The +2000 only after a card was looked at | engine/test/cards/ST07-016.test.ts |
| ST-08 | ST08-009 | "If there is a Character with a cost of 0, draw 1 card" | A Character of either player, current cost, read on resolution | Only the opponent's, or only yours | engine/test/cards/ST08-009.test.ts |

## Stand-ins

Every test file naming ST08-001 or ST09-001 (directly, or through a helper constant such as `OTHER_LEADER`, `WANO_LEADER`, `YAMATO_LEADER`, `LUFFY_LEADER`) and every file naming another card of the group was run: 1,211 + 573 files, all pass except the three below, which broke on ST08-001 as a stand-in Leader (its [Your Turn] now asks for a DON!! pick after a K.O.).

- `engine/test/cards/OP10-090.test.ts`, `OP10-106.test.ts`, `OP10-109.test.ts`: fixed once in `engine/test/cards/helpers-a10g3.ts`, whose `mk` now strips the abilities of `OTHER_LEADER` (ST08-001) with `withAbilities(..., [])` when it is p1's Leader. What the tests check is unchanged; the other 29 files that import the helper still pass.

ST09-001 needed no edit in any of its 48 files.

`cards/test/measure.test.ts` (coverage report up to date) fails until the lead runs `npm run cards:measure` after merging, as the brief says.
