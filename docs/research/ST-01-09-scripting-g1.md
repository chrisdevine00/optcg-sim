# ST-01 to ST-09 scripting, group 1 of the batch: readings

Start: Sat Dec 19 18:40:22 EST 2026. End: Sat Dec 19 20:34:00 EST 2026.

Cards (20): ST01-001, ST01-002, ST01-004, ST01-005, ST01-006, ST01-007, ST01-012, ST01-013, ST01-014, ST01-015, ST01-016, ST01-017, ST02-001, ST02-003, ST02-004, ST02-005, ST02-008, ST02-009, ST02-010, ST02-013. Keyword-only (verified override with `keywords`, no script): ST01-006, ST02-004. The other 18 have a script and a test file. Every card had no override or an unverified one; all 20 are now `verified: true` against the official card list (series 569001 and 569002, read 2026-12-18); the data text matched, except ST02-009 (the list prints `{Supernovas} or {Heart Pirates}` where the data had quotes: a `textPatches` entry, wording only). ST01-012 gets the printed `keywords: ["Rush"]`. One line per reading, with the card text.

- **ST01-001 Monkey.D.Luffy (Leader)** "[Activate: Main] [Once Per Turn] Give this Leader or 1 of your Characters up to 1 rested DON!! card." As EB01-007: the target (Leader or a Character, exactly 1) is chosen, then 1 rested DON!! is given; with no rested DON!! nothing is given (QA Q1: a DON!! already given is not rested). The target may be rested or active (Q2).
- **ST02-001 Eustass"Captain"Kid (Leader)** "[Activate: Main] [Once Per Turn] (3) You may trash 1 card from your hand: Set this Leader as active." Costs `restDon: 3` and a hand trash of exactly 1 (not offered with fewer than 3 active DON!! or an empty hand); the set-active is on the Leader, which may attack again (Q15).
- **ST01-002 Usopp** "[DON!! x2] [When Attacking] Your opponent cannot activate a [Blocker] Character that has 5000 or more power during this battle." As OP01-120 (M6b-Q12): the 5000 is current power when [When Attacking] resolves; a Blocker pumped later stays free, one already used stays the target (Q3). [Trigger] play this card.
- **ST01-004 Sanji** "[DON!! x2] This Character gains [Rush]." As OP08-013; a rested Sanji cannot attack (Q4).
- **ST01-005 Jinbe** "[DON!! x1] [When Attacking] Up to 1 of your Leader or Character cards other than this card gains +1000 power during this turn." `not isSelf`, "up to 1"; another [Jinbe] is a target (Q5).
- **ST01-007 Nami** "[Activate: Main] [Once Per Turn] Give up to 1 rested DON!! card to your Leader or 1 of your Characters." As EB01-007; Nami may take it herself (Q6).
- **ST01-012 Monkey.D.Luffy** "[Rush] [DON!! x2] [When Attacking] Your opponent cannot activate [Blocker] during this battle." The OP01-120 form with no power filter, on every opposing Character with [Blocker]; ends with the battle (Q9).
- **ST01-013 Roronoa Zoro** "[DON!! x1] This Character gains +1000 power." As ST37-008, a permanent with a DON!! given, both turns (Q10).
- **ST01-014 Guard Point** "[Counter] Up to 1 of your Leader or Character cards gains +3000 power during this battle. [Trigger] ... +1000 power during this turn." Two "up to 1" picks on the Leader or Characters.
- **ST01-015 Gum-Gum Jet Pistol** "[Main] K.O. up to 1 of your opponent's Characters with 6000 power or less. [Trigger] Activate this card's [Main] effect." Current power (Q11).
- **ST01-016 Diable Jambe** "[Main] Select up to 1 of your {Straw Hat Crew} type Leader or Character cards. Your opponent cannot activate [Blocker] if that Leader or Character attacks during this turn." `cannotActivateBlockerAgainstIt` for the turn on the selected card only (Q12). "[Trigger] K.O. up to 1 of your opponent's [Blocker] Characters with a cost of 3 or less." The [Blocker] is the Character's own current keyword: the word in another card's text (ST01-012, Q13) does not count, a negated printed one does not (Q67), a granted one does (Q68).
- **ST01-017 Thousand Sunny** "[Activate: Main] You may rest this Stage: Up to 1 {Straw Hat Crew} type Leader or Character card on your field gains +1000 power during this turn." Cost `restSelf`; usable the turn it is played (Q14).
- **ST02-003 Urouge** "[DON!! x1] If you have 3 or more Characters, this card gains +2000 power." A permanent with a DON!! and a count of your Characters (himself included, Q17) read continuously (Q16, Damage Step), both turns (Q18).
- **ST02-005 Killer** "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less." As OP03-029. [Trigger] play this card.
- **ST02-008 Scratchmen Apoo** "[DON!! x1] [When Attacking] Rest up to 1 of your opponent's DON!! cards." As OP04-021: only active DON!! in the opponent's cost area (Q22, Q23).
- **ST02-009 Trafalgar Law** "[On Play] Set up to 1 of your {Supernovas} or {Heart Pirates} type rested Characters with a cost of 5 or less as active." Characters only, not the Leader (Q25); the Character may attack again (Q24).
- **ST02-010 Basil Hawkins** "[DON!! x1] [Once Per Turn] [Your Turn] If this Character battles your opponent's Character, set this card as active." R2 of the audit: one [Once Per Turn] ability with two timings, `battleEnded` (the opponent's Character survived) or `koed` with `inBattleWith: 'self'` (Hawkins K.O.'d it); only when the Damage Step resolved against a Character (Q27 to Q30). A battle on the Leader, even blocked by a Character (Q28), counts through the K.O. or the survival of the blocker.
- **ST02-013 Eustass"Captain"Kid** "[Blocker] [DON!! x1] [End of Your Turn] Set this Character as active." As OP04-027; mandatory (Q31); nothing happens when active (Q32).

Test notes: p1 Leaders in these tests are ST04-001 (`PLAIN_PURPLE`) or ST03-001 (`PLAIN_BLUE`), neither of which this group scripts. Vanilla [Blocker]s used: EB01-017 (2000), OP02-038 (4000, cost 3), OP04-067 (cost 4), OP09-109 (5000).

## Stand-ins (ST01-001, ST02-001)

Whole `engine/test`, `ai/test` and `app/test` run after scripting (5480 files, 45499 tests). ST01-001's new [Activate: Main] and ST02-001's made 14 test files fail, all the same shape ("no Activate is offered", on either player's turn, with ST01-001 as the default Leader). Fix in each: `withAbilities(g.state, 'ST01-001', [])` before the assertion, nothing else changed: engine/test/cards/OP02-112, OP04-077, OP09-054, OP09-071, ST21-004, ST29-011, ST31-005; engine/test/independent/cards/OP01-082, OP02-082, OP02-092; engine/test/independent/cards/op11/OP11-070; engine/test/independent/cards/w6/OP10-027, OP12-080, PRB01-001 (all `.test.ts`).

Two more failures are expected, not stand-ins: `app/test/filters.test.ts` ("Automated only" ... `expected 240 to be less than 240`: with these Leaders scripted, the browser fixture no longer has any card that the filter drops, so the strict `toBeLessThan(all.length)` fails; the lead should decide the fix) and `engine/test/qa-ledger.test.ts` for `qa_st-01-st-04.json` (29 rulings "the card is scripted now; check this ruling": the lead fills the ledger from the table below).

No `DECK_RULES` entry is needed (no "any number of this card in your deck" card in the group).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q1 | ST01-001 | engine/test/cards/ST01-001.test.ts | Q1: a DON!! already given to a Character is not a rested DON!!: with none rested nothing is given |
| Q2 | ST01-001 | engine/test/cards/ST01-001.test.ts | Q2: the target may be rested or active (the given DON!! orientation does not matter) |
| Q3 | ST01-002 | engine/test/cards/ST01-002.test.ts | Q3: a Blocker that blocked at 4000 and is then pumped past 5000 stays the target |
| Q4 | ST01-004 | engine/test/cards/ST01-004.test.ts | Q4: a rested Sanji cannot attack even with [Rush] |
| Q5 | ST01-005 | engine/test/cards/ST01-005.test.ts | Q5: another [Jinbe] is a legal target |
| Q6 | ST01-007 | engine/test/cards/ST01-007.test.ts | Q6: Nami may give the DON!! to herself |
| Q9 | ST01-012 | engine/test/cards/ST01-012.test.ts | Q9: the lock ends with the battle: a later attack by another Character can be blocked |
| Q10 | ST01-013 | engine/test/cards/ST01-013.test.ts | Q10: the +1000 also applies during the opponent's turn |
| Q11 | ST01-015 | engine/test/cards/ST01-015.test.ts | Q11: reads current power: a Character raised above 6000 cannot be chosen |
| Q12 | ST01-016 | engine/test/cards/ST01-016.test.ts | Q12: the selected Character cannot be blocked this turn; another attacker can |
| Q13 | ST01-016 | engine/test/cards/ST01-016.test.ts | Q13: a Character that only has the word [Blocker] in its text (ST01-012) is not a target |
| Q14 | ST01-017 | engine/test/cards/ST01-017.test.ts | Q14: usable the turn it is played, and a {Straw Hat Crew} Leader is a target |
| Q15 | ST02-001 | engine/test/cards/ST02-001.test.ts | Q15: the Leader that already attacked can attack again after it is set active |
| Q16 | ST02-003 | engine/test/cards/ST02-003.test.ts | Q16: power is read at the Damage Step: dropping to 2 Characters during the Counter Step loses the +2000 |
| Q17 | ST02-003 | engine/test/cards/ST02-003.test.ts | [DON!! x1]: with 3 Characters (Q17: himself counts) and a DON!! given he gains +2000 |
| Q18 | ST02-003 | engine/test/cards/ST02-003.test.ts | Q18: it applies during the opponent's turn too |
| Q22 | ST02-008 | engine/test/cards/ST02-008.test.ts | Q22: only active DON!! can be chosen: with none active nothing is asked |
| Q23 | ST02-008 | engine/test/cards/ST02-008.test.ts | Q23: a DON!! given to the opponent's Character is not in the cost area: it cannot be chosen |
| Q24 | ST02-009 | engine/test/cards/ST02-009.test.ts | Q24: a Character that already attacked, once set active, can attack again |
| Q25 | ST02-009 | engine/test/cards/ST02-009.test.ts | Q25: the Leader cannot be chosen |
| Q26 | ST02-010 | engine/test/cards/ST02-010.test.ts | is Once Per Turn, and Q24-style re-attack: set active, it may attack again, the second battle does not reset it |
| Q27 | ST02-010 | engine/test/cards/ST02-010.test.ts | [DON!! x1] battles a Character and K.O.s it: set active at the end of the battle |
| Q28 | ST02-010 | engine/test/cards/ST02-010.test.ts | Q28: attacking the Leader, the opponent blocks with a Character: becomes active |
| Q29 | ST02-010 | engine/test/cards/ST02-010.test.ts | Q30: the opposing Character leaving the field before the Damage Step does not activate it |
| Q30 | ST02-010 | engine/test/cards/ST02-010.test.ts | Q30: the opposing Character leaving the field before the Damage Step does not activate it |
| Q31 | ST02-013 | engine/test/cards/ST02-013.test.ts | [DON!! x1] [End of Your Turn]: a rested Kid with 1 DON!! given is set active (Q31: mandatory) |
| Q32 | ST02-013 | engine/test/cards/ST02-013.test.ts | Q32: an active Kid with DON!! given: nothing is asked or changes |
| Q67 | ST01-016 | engine/test/cards/ST01-016.test.ts | Q67: a printed [Blocker] that is negated is not a target |
| Q68 | ST01-016 | engine/test/cards/ST01-016.test.ts | Q68: a granted [Blocker] stays a target even when the Character is negated |

Q numbers are the audit's (file order of `qa_st-01-st-04.txt`). The ST02-010 file has five tests for Q26 to Q30: re-attack after the set-active (Q26), the end-of-battle timing (Q27), a blocked Leader attack (Q28), a Character that leaves before the Damage Step (Q29, Q30). Q29's Jinbe [On Block] case is the same "target gone before the Damage Step" shape as Q30 and is covered by that test.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| ST-01 | ST01-002 | "cannot activate a [Blocker] Character that has 5000 or more power during this battle" | The power is read when [When Attacking] resolves (as OP01-120, M6b-Q12); a Blocker pumped later stays free | Read at the block | engine/test/cards/ST01-002.test.ts |
| ST-02 | ST02-010 | "If this Character battles your opponent's Character, set this card as active" | Two timings in one [Once Per Turn] ability: `battleEnded` (survivor) or `koed` `inBattleWith: 'self'` (K.O.'d); in the second case Hawkins is set active at the K.O., not at the end of the battle | A `battleEnded` flavour that also fires after a K.O. | engine/test/cards/ST02-010.test.ts |
