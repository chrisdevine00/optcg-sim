# OP-03 group 4 independent tests: disagreements

Start: Sat Dec 19 13:49:30 EST 2026
End: Sat Dec 19 14:02:12 EST 2026

- RESOLVED (review m6b-OP-03 R3): the engine picks the 2 face-down cards at random from the seeded RNG (`blind`), the project's reading for a face-down hand; the test is now a passing test of the random pick. OP03-078 Issho, test "QA-OP03: I am asked to choose the 2 cards (the opponent's cost-5 and cost-6 cards)": the text and the Q&A say the player who activates the [On Play] chooses the 2 cards from the opponent's face-down hand. The engine trashes 2 cards at once with no decision (it took the last two cards of the hand) and the player is never asked.
- RESOLVED (review m6b-OP-03 R4): CR 8-3-1, 8-3-1-1, 8-3-1-3: the one colon follows "from your hand", so DON!! -1 and the trash are one activation cost; the test now asserts that with no cost-5 Character no DON!! is paid. OP03-070 Monkey.D.Luffy, test "DON!! −1 is its own effect: it is offered even with no cost-5 Character in hand": the text has no colon after "DON!! −1 (...)"; only "You may trash 1 Character card with a cost of 5 from your hand:" is the cost of the [Rush]. The engine merges both into one optional cost ("pay DON!! −1 and trash 1 card"), so with no cost-5 Character in hand the DON!! −1 is not offered at all. (A reading call: if the owner rules the DON!! −1 is part of the cost, drop this test.)
