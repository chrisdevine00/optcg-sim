# OP-01 independent tests, group 4: disagreements

Started: Sat Dec 19 18:13:16 EST 2026
Ended: Sat Dec 19 18:22:18 EST 2026

Cards: OP01-074, 075, 077 to 080, 082 to 090, 093 to 096.

No disagreements: every test passes against the scripts. No `it.fails` tests.

Notes (not disagreements):

- OP01-075 deck-legality tests use the public `deckIssues` (format 'free'); Pacifista raises no copy-limit issue and a 51-card deck is still rejected.
- Several Q&A entries for OP01-077, 080, 084, 086, 087 describe other wording than the card text in cards/data (for example an [On K.O.] on Perona); the tests follow the card text.
- OP01-093 asks "how many DON!! will you add (0 or 1)" as a mode pick after the cost; the tests answer it.

## Resolved (fix round)

Causes found by the M6b OP-01 review (R5), `docs/reviews/m6b-OP-01.md`:

- The note that several Q&A entries (OP01-077, 080, 084, 086, 087) describe other wording than the card text (for example an [On K.O.] on Perona) is a misreading of the PDF layout: the header line follows its questions, so each entry belongs to the next card. Q63 ([On K.O.] draw is mandatory) is OP01-080's; Q64 and Q65 (a {Baroque Works} Event of any colour; none found) OP01-084's; Q66 (played on the opponent's turn: "at the end of that turn") OP01-085's; Q67 ([Counter] or [Trigger] returns your own Character) OP01-086's; Q69 (a Character played by the [Counter] cannot block) OP01-087's; the "look at 3" question OP01-088's. The ledger attributes them right and the card text is the official one apart from OP01-087's "Character card" (review R1, fixed).
