# OP-06 independent tests, group 4: disagreements

Started: Fri Dec 18 20:13:37 EST 2026
Ended: Fri Dec 18 20:25:42 EST 2026

1. OP06-116 Reject, test "mode 1 adds nothing from our Life to the hand (the "Then" is part of the damage mode)" (kept as `it.fails`).
   Text: "[Main] Choose one: - K.O. up to 1 of your opponent's Characters with a cost of 5 or less. - If your opponent has 1 Life card, deal 1 damage to your opponent. Then, add 1 card from the top of your Life cards to your hand." The official Q&A (OP06-116) quotes the whole second bullet, "If your opponent has 1 Life card, deal 1 damage to your opponent. Then, add 1 card from the top of your Life cards to your hand.", as one mode, so the "Then" reads as part of the damage mode only. Engine: after mode 1 (K.O.) it also moves our top Life card to the hand (Life 4 to 3). The dataset prints "Then, ..." on a separate line, so the layout is ambiguous; if the "Then" is meant to follow both modes, this test is wrong, not the script.

Readings checked and agreed (not disagreements):
- OP06-097 Negative Hollow: the activating player picks the card blind (official ST10/OP17 Q&A, effect-dsl E-Q5), so no decision is asked of the opponent.
- OP06-095 Shadows Asgard: "you may K.O. any number" is a single optional "any number" choose; choosing none declines.
- A "You may rest this Stage" / "You may A:" cost on an [Activate: Main] is committed by activating (no second yes/no): OP06-098.

## Resolved (m6b review fix round, R1)

- OP06-116 Reject (item 1): the test was right and the script was wrong. QA-OP06 Q61 quotes the second bullet with the "Then" in it, so the add-a-Life-card step belongs to the damage mode only. The script now adds nothing after the K.O. mode, and the test is a plain `it`.
