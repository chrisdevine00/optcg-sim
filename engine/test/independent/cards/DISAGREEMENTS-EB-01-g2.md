# EB-01 group 2 independent tests: disagreements

Started: Fri Dec 18 22:25:22 EST 2026
Finished: Fri Dec 18 22:39:34 EST 2026

Cards: EB01-031 033 034 035 036 037 039 040 042 043 044 045 046 048 049 050 051 053 054 056 057 058 059 060 061

No disagreements. Every test passes against the scripts on cards/EB-01 (no `it.fails`).

Notes (test-side facts, not engine bugs):
- EB01-050: the Event is trashed before it resolves (CR 2-7-3, 8-4-2), so 29 cards in the trash plus the Event make the 30 the text asks for. The tests pin 29 (works) and 28 (does not).
- EB01-042: the Q&A names OP04-082 Kyros, which has no script in the engine. The same shape is tested with the scripted OP10-044 Cub.
- No card has a printed cost of 0; cost 0 Characters are made with Hina (ST06-008, -4 cost) in the Kyros, Brook and Laboon tests.
