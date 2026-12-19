# OP-01 independent tests, group 4: disagreements

Started: Sat Dec 19 18:13:16 EST 2026
Ended: Sat Dec 19 18:22:18 EST 2026

Cards: OP01-074, 075, 077 to 080, 082 to 090, 093 to 096.

No disagreements: every test passes against the scripts. No `it.fails` tests.

Notes (not disagreements):

- OP01-075 deck-legality tests use the public `deckIssues` (format 'free'); Pacifista raises no copy-limit issue and a 51-card deck is still rejected.
- Several Q&A entries for OP01-077, 080, 084, 086, 087 describe other wording than the card text in cards/data (for example an [On K.O.] on Perona); the tests follow the card text.
- OP01-093 asks "how many DON!! will you add (0 or 1)" as a mode pick after the cost; the tests answer it.
