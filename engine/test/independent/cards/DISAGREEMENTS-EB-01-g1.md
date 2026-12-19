# EB-01 group 1 independent tests: disagreements

Start: Fri Dec 18 22:25:22 EST 2026
End: Fri Dec 18 22:39:18 EST 2026

| Card | Test | Text / Q&A says | Engine did |
| --- | --- | --- | --- |
| EB01-022 Inazuma | `Q8: Ivankov Leader, hand empty: both [End of Your Turn] draws are reachable` (`it.fails`) | Q&A Q8: with OP02-049 Emporio.Ivankov as Leader and 0 cards in hand at the end of my turn, after Ivankov draws 2 Inazuma's effect can draw 2 more (4 cards). Both effects trigger together, so the turn player orders them (CR 8-6-1) and the Ivankov-first order must be reachable. | No `order` decision is offered. Only Inazuma's effect activated (it ran first, drawing 2); Ivankov's "0 cards in hand" check then failed, leaving 2 cards in hand instead of 4. |

- Resolved (review EB-01 R1, 2026-12-19): not an engine gap. OP02-049 Ivankov has no script, so the real Leader draws nothing; with its ability planted the engine offers both orders and Ivankov first draws 4. The `it.fails` stays until OP02-049 is scripted (Task 13), then it runs on the real card.
