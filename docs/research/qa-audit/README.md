# The Q&A audit: our cards against Bandai's official rulings

**Done:** 2026-12-06. **Sources:** every Q&A PDF linked from https://en.onepiece-cardgame.com/rules/faq/ (48 files, the newest dated 2026-11-20), one ledger per file here. Each ledger's `source` is the exact PDF address with its date.

**How it works.** `scripts/qa/parse.py` splits the PDFs' text (`pdftotext -layout`, kept in `.cache/qa-audit/`, not committed: Bandai's text may not be reproduced) into one row per ruling, numbered in file order. Every row on a card we script was checked by running the engine: a test in `engine/test/qa/<file>.test.ts` (named `Q<n>: ...`) or an existing card test that already asserts it. Each row holds our own paraphrase (`about`), never Bandai's wording.

**Verdicts:** `tested` (the engine agrees), `fixed` (our card script was wrong and is fixed), `engine-gap` (the engine is wrong in a way the card's script cannot fix; the test is `it.fails` until it is), `not-applicable` (not something the simulator models; the row says why), `not-scripted` (the card has no script yet).

**`engine/test/qa-ledger.test.ts` keeps it honest:** every row has a verdict; every cited test exists; an engine gap's test is an expected failure; and a `not-scripted` row on a card that has since been scripted fails, so scripting a card brings its rulings due.

## Results

| Verdict | Rulings |
| --- | --- |
| tested | 700 (63 of them from the general rules Q&A) |
| fixed | 41 (14 card scripts, 27 engine gaps fixed 2026-12-07) |
| engine-gap | 2 (both wait on the owner: Bandai's sources disagree) |
| not-applicable | 8 |
| not-scripted | 653 |

**Fixed card scripts (14 rows, 13 cards):** OP18-051 Mr.4 & Miss.MerryChristmas (the cost 5 slot is now picked first, so a cost 5 pick can no longer leave a cost 6 Character unreachable: the owner's report), OP18-005 Kung Fu Jugon, OP17-010 Fossa, OP17-117 Maser Saber, OP16-025, OP16-029, OP16-048, OP16-057, OP16-058, OP12-017 Color of Observation Haki, EB02-012, EB02-033, EB02-059. Most were a Leader "treated as a card with all card names" (the sealed event's Leader) not counting where the card names a card.

## Engine gaps, by cause (29 rows; 27 fixed 2026-12-07)

Fixed (each row's `verdict` is now `fixed`, its test a plain `it`; DECISIONS 2026-12-07):

1. **Negation in card filters (8).** "Has a [Trigger]" and "has an [On Play]/[When Attacking]" are false for a negated card, and a card that left the field is read with its keywords as they were there (a negated [Blocker] gone, a granted one kept). qa_op09 Q54, qa_op17 Q67-69, qa_eb03 Q23, qa_prb01 Q5, qa_eb05 Q21 and Q23.
2. **Left the field, and when conditions are read (5).** A card that leaves the field before its queued effect resolves does not resolve it (qa_op11 Q7, Q41; qa_op10 Q24; qa_prb02 Q5). An auto effect's conditions are read when it activates (CR 8-4-1-1); only [DON!! xN], the turn and the K.O.'s cause are read at the event (CR 8-3-2-3) (qa_op11 Q25, Ichiji).
3. **Effects that activate together (5).** The effects waiting when the game reaches a point where effects resolve form one wave: the turn player's first (CR 8-6-1), and a player with two or more orders them. Effects that activate while the wave resolves wait for the next wave. The phase steps keep their fixed order (start of the game, of the turn and of the Main Phase; the End Phase). qa_op05 Q39; qa_op10 Q18, Q23; qa_op11 Q44; qa_op09 Q50.
4. **Cards removed together (3).** Every card one effect K.O.s or removes is offered its replacements while all of them are still on the field, and only then do they leave. qa_op10 Q16, Q20; qa_op11 Q3.
5. **"All your Life" as a cost (2)** needs at least one Life card. qa_op18 Q10, Q37.
6. **Cost effects in order (2).** Permanent cost effects before timed ones, the turn player's first; a cost-filtered one is checked again with everything applied. qa_op10 Q47, Q49 (OP10-042 Usopp).
7. **Singles (2).** qa_op13 Q9: OP13-028 Shanks's ban covers only playing from hand by paying the cost. qa_op16 Q27: the rules' trash to make room is not "removed from the field" (it still "leaves the field").

Still open (the owner decides; BACKLOG §30):

- **qa_op16 Q31, OP16-048 Buggy:** the Q&A lets an attacked [Prisoner of Impel Down] given [Blocker] block the attack on itself; Comprehensive Rules 10-1-4-1 says [Blocker] protects "one of your other cards", and an attacked Character is normally rested.
- **qa_op16 Q43, OP16-081 Otama:** the Q&A allows the -2000 when only the opponent has a cost 8 or more Character; the card text in our data says "If you have". The script follows the card text.
