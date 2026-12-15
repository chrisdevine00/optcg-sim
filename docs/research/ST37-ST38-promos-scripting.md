# ST-37, ST-38 and the December 2026 promos: verification and readings

Method: docs/runbooks/new-set.md steps d and e, 2026-12-15. 40 cards scripted; the other 5 (ST37-004, ST37-011, ST38-002, ST38-014, P-110) have no effect text. No new engine shape was needed.

## Verification

- **ST-37 and ST-38:** every card's name, color, cost, power, Counter, attribute, types, block and text compared with the official card list (series 569037 and 569038, read in a browser). One difference: **ST37-002 Usopp has a +1000 Counter** (the official list and the printed card), which Limitless lacks; fixed in its override. ST37-013 Vivi & Karoo shows "-" for power on the list and 0 on the card.
- **P-110, P-135, P-155, P-157** (series 569901) and **P-152, P-153, P-154** (569801): no differences.
- **P-040, P-108, P-116, P-118** are not on the official English list. Their text and stats were read from the scan of the printed card.
- **Official Q&A:** qa_st-37 and qa_st-38 (2026-12-11), 9 rulings each, and the 2 on P-040. All are in `qa-audit/`, each with a test. None contradicted a script.

## Tests

- Author tests: one file per card in `engine/test/cards/`. Independent tests by an agent that had not seen the scripts, the author tests or this file: 293 in `engine/test/independent/cards/`, no disagreements, so there is no DISAGREEMENTS file.
- 400 random full games between decks of these cards (not kept as a test): no anomaly, no broken invariant; 37 of the abilities came up.
- Not tested: that a Character played after P-152 gets no +2000 (its cost of 10 leaves no DON!! to play one).

## Readings

- "If you only have {Alabasta} type Characters": true only with at least one Character (Q&A ST37-015, ST37-017; as OP17-118), and a Character counts itself (ST37-014).
- ST37-001: the hand is counted when the delayed effect resolves at the end of the turn, not when the cards are drawn. Each attack by the Leader sets up its own; the second finds 7 cards or fewer.
- ST37-009 Igaram: one use covers every {Alabasta} Character removed by the same effect, himself included. The prompt now names all of them (engine `offerReplacement`; it named only the first, so a "no" could lose a card the player was not told about).
- ST37-012 Chaka & Pell: "If your Leader has the {Alabasta} type" follows the colon, so the card can be trashed for nothing with another Leader. The redirect is D3 (as ST36-005).
- ST37-013: the opponent's trash follows "Then", so it does not need a DON!! to have been given. The hand is read after that.
- ST37-015 [Trigger] and ST37-017 [Main] trash the Character: not a K.O., so no [On K.O.].
- ST38-001: the K.O. is a cost, and the [On K.O.] of that Character waits for the Leader's draw (Q&A; ST38-007 draws nothing from 4 cards).
- ST38-004, ST38-015: "1 Character" is either player's. ST38-015 picks hand or deck first, then the Character (as OP11-050).
- ST38-013: the count reads base cost 4 or more; the K.O. reads current cost.
- ST38-016: the Event is in the trash when it resolves, so it counts toward 10 (Q&A), and its [Main] may return itself.
- P-118: "with a cost of 5 or less" limits both kinds of card. P-157: the card trashed for the cost may be the one played.
