# The Q&A audit: our cards against Bandai's official rulings

**Done:** 2026-12-06. **Sources:** every Q&A PDF linked from https://en.onepiece-cardgame.com/rules/faq/ (48 files, the newest dated 2026-11-20), one ledger per file here. Each ledger's `source` is the exact PDF address with its date.

**How it works.** `scripts/qa/parse.py` splits the PDFs' text (`pdftotext -layout`, kept in `.cache/qa-audit/`, not committed: Bandai's text may not be reproduced) into one row per ruling, numbered in file order. Every row on a card we script was checked by running the engine: a test in `engine/test/qa/<file>.test.ts` (named `Q<n>: ...`) or an existing card test that already asserts it. Each row holds our own paraphrase (`about`), never Bandai's wording.

**Verdicts:** `tested` (the engine agrees), `fixed` (our card script was wrong and is fixed), `engine-gap` (the engine is wrong in a way the card's script cannot fix; the test is `it.fails` until it is), `not-applicable` (not something the simulator models; the row says why), `not-scripted` (the card has no script yet).

**`engine/test/qa-ledger.test.ts` keeps it honest:** every row has a verdict; every cited test exists; an engine gap's test is an expected failure; and a `not-scripted` row on a card that has since been scripted fails, so scripting a card brings its rulings due.

## Results

| Verdict | Rulings |
| --- | --- |
| tested | 700 (63 of them from the general rules Q&A) |
| fixed | 14 |
| engine-gap | 29 |
| not-applicable | 8 |
| not-scripted | 653 |

**Fixed card scripts (14 rows, 13 cards):** OP18-051 Mr.4 & Miss.MerryChristmas (the cost 5 slot is now picked first, so a cost 5 pick can no longer leave a cost 6 Character unreachable: the owner's report), OP18-005 Kung Fu Jugon, OP17-010 Fossa, OP17-117 Maser Saber, OP16-025, OP16-029, OP16-048, OP16-057, OP16-058, OP12-017 Color of Observation Haki, EB02-012, EB02-033, EB02-059. Most were a Leader "treated as a card with all card names" (the sealed event's Leader) not counting where the card names a card.

## Engine gaps, by cause (29 rows)

1. **Negation is not seen by card filters (8).** `hasTrigger`, `hasTiming` and a K.O.'d card's keywords read the printed card: a negated Character still "has a [Trigger]" or an [On Play]/[When Attacking], and a K.O.'d card's last-known keywords ignore negation and granted keywords. qa_op09 Q54, qa_op17 Q67-69, qa_eb03 Q23, qa_prb01 Q5, qa_eb05 Q21 and Q23.
2. **A card that has left the field still resolves its queued trigger, and conditions are read too early (5).** qa_op11 Q7, Q25, Q41; qa_op10 Q24; qa_prb02 Q5.
3. **Simultaneous triggers: no order choice, and no turn-player priority (5).** qa_op05 Q39; qa_op10 Q18, Q23; qa_op11 Q44; qa_op09 Q50.
4. **Replacement effects in groups (3):** a replacer that is itself among the cards removed (qa_op10 Q16, Q20); two K.O.s at once read one trash count (qa_op11 Q3).
5. **A cost of "all your Life" is paid with 0 Life (2):** qa_op18 Q10 (OP18-020), Q37 (OP18-117 Buster Call).
6. **Cost modifiers in the wrong order with a conditional +1 (2):** qa_op10 Q47, Q49 (OP10-042 Usopp).
7. **One each:** qa_op13 Q9 (OP13-028 Shanks: "cannot play from hand" should mean by paying the cost only); qa_op16 Q27 (OP16-041: the trash to make room for a 6th Character is not "removed from the field"); qa_op16 Q31 (OP16-048: an attacked Prisoner given [Blocker] may block that attack); qa_op16 Q43 (OP16-081 Otama: the Q&A and the errata'd card text disagree; undecided).
