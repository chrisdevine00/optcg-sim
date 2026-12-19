# OP-05 independent tests, group 4: disagreements with the engine

Start: Fri Dec 18 21:56:04 EST 2026
End: Fri Dec 18 22:17 EST 2026

One entry per `it.fails` test.

- OP05-096 I Bid 500 Million!!, test `"mode 1 does not draw even with a {Celestial Dragons} Character (the draw is mode 3's)"`. The text lists the draw ("Then, if you have a [Celestial Dragons] type Character, draw 1 card.") at the end of the third bullet (place in Life), so I read it as part of mode 3 only. The engine draws 1 card after mode 1 (K.O.) too when a {Celestial Dragons} Character is on the field. The flat card text is ambiguous on whether the "Then" closes only the third bullet or follows all three; the printed bullet layout favours mode 3 only.

**Settled (OP-05 engine wave, 2026-12-18): the test was right; the script changed.** The official card list prints the "Then" on its own line after the three bullets, the same layout as OP06-116 Reject, whose official Q&A (QA-OP06 Q61) quotes the last bullet together with its "Then". With no OP05-096 ruling, the script now follows that precedent: the draw closes the third mode only. The test is `it` now; the reading is logged in `docs/OPEN-QUESTIONS.md`.
