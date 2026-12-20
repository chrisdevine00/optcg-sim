# OP-01 independent tests, group 5: disagreements

Started: Sat Dec 19 18:21:03 EST 2026
Ended: Sat Dec 19 18:31:44 EST 2026

Cards: OP01-097, 099, 100, 101, 102, 104, 106, 108, 109, 111, 112, 113, 114, 115, 116, 117, 118, 119, 121.

No disagreements: every test passes against the scripts. No `it.fails` tests.

Notes (not disagreements):

- OP01-099 Kurozumi Semimaru: the text ("Kurozumi Clan type Characters other than your [Kurozumi Semimaru]") does not
  say whose Characters are protected. The tests only cover the owner's own Characters.
- The Q&A text file's rows for OP01-108, 109, 112 and 116 to 119 sit under neighbouring card ids (the PDF columns are
  shifted), so only the rows that clearly match the card text are cited (101, 102, 113, 114, 118).
- OP01-118 with only 1 DON!! on the field after its cost: the "you may" DON!! -2 cost cannot be paid, so the test
  accepts either "not usable" or "usable, no effect".

## Resolved (fix round)

Causes found by the M6b OP-01 review (R5), `docs/reviews/m6b-OP-01.md`:

- The note that the Q&A rows for OP01-108, 109, 112 and 116 to 119 sit under neighbouring card ids because the PDF columns are shifted is the same header-after-questions layout, not a shift: the ledger rows Q88 to Q98 are right.
- OP01-099: the author test covers the opponent's {Kurozumi Clan} Characters and the review probe the reverse; the independent test now adds the opponent's side (review R6).
- OP01-118 with 1 DON!! on the field after its cost: the DON!! -2 cannot be paid, so "yes" is not a legal action and nothing happens; the independent test now asserts that (review R6).
