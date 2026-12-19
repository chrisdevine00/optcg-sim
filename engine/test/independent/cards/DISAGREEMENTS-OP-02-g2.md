# OP-02 independent tests, group 2: disagreements

Start: Sat Dec 19 15:18:06 EST 2026
End: Sat Dec 19 15:36:25 EST 2026

Cards: OP02-022, 023, 024, 027, 029, 030, 031, 032, 034, 035, 036, 037, 040, 041, 042, 044, 045, 046.

Four `it.fails` tests, one root cause: a type "including" X matches any type that contains X (the text reads `a type including "Whitebeard Pirates"`, as in OP08-052, OP08-053 and OP08-055 where the engine already agrees). The OP-02 scripts match only the exact type {Whitebeard Pirates}.

- OP02-022 Whitebeard Pirates, "a type "including" Whitebeard Pirates counts: {Former Whitebeard Pirates} Marco is offered": text says Characters with a type including "Whitebeard Pirates" can be added; the engine offered only the exact-type Character (Atmos), not OP01-023 Marco {Former Whitebeard Pirates}.
- OP02-022 Whitebeard Pirates, "...{Whitebeard Pirates Allies} LittleOars Jr. is offered": same text; the engine offered nothing for OP02-020 {Whitebeard Pirates Allies}.
- OP02-024 Moby Dick, "...{Former Whitebeard Pirates} Marco gains +2000": text says all your Characters with a type including "Whitebeard Pirates" gain +2000; the engine left Marco at 5000.
- OP02-024 Moby Dick, "...{Whitebeard Pirates Allies} LittleOars Jr. gains +2000": same text; the engine left LittleOars Jr. at 9000.

Notes on the test setup (not script faults):
- The Q&A extract in the main tree's qa_op02.txt is laid out in columns and some rows are attached to the wrong card heading (the OP02-023 rows about paying "add 1 Life card to hand" costs and the OP02-024 rows about Newgate's +2000 appear under neighbouring cards). The tests follow the answers, not the headings; the Q numbers in the file headers are from the ledger and cover Q12 to Q14 for OP02-023.
- The Leader OP02-001 Edward.Newgate [End of Your Turn] add-Life effect did not fire in a scenario at all (hand stayed 0 after ending a turn with 3 Life). It is not a group 2 card, so no test depends on it; the OP02-023 lock is tested with OP08-103 Charlotte Custard's "add 1 Life card to hand" cost instead.
- Shishilian (OP02-032) is itself a {Minks} Character with cost 2, so it is one of its own set-active targets.

## Resolved (lead, 2026-12-19)

All four disagreements were one script fault: OP02-022 and OP02-024 filtered on the exact type {Whitebeard Pirates}. Their text says "a type including", so they now use `typeIncludes`, as OP02-018, OP02-019 and OP08-052 do. The four `it.fails` are now passing `it` tests.

## Resolved (fix round, 2026-12-19)

The note that the Leader OP02-001 Edward.Newgate [End of Your Turn] add-Life effect "did not fire" described a stale registry: group 1 was not yet listed in `cards/effects/OP-02/index.ts` and `registry.ts` when the blind tests ran. At the head the registry is current and the effect fires (`engine/test/cards/OP02-001.test.ts`, Q1). It was never an engine fault.
