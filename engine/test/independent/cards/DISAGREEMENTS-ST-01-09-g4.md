# Disagreements, ST-01 to ST-09 group 4 (ST05-016/017, ST06-001/002/004/005/006/007/010/012/014..017, ST07-001/003/004/005/007/008)

Started: Sat Dec 19 20:27:02 EST 2026
Ended: Sat Dec 19 20:40:40 EST 2026

No disagreements: every test passes against the scripts as written.

Notes (not disagreements):

- No printed Character has cost 0, so cost-0 targets (ST06-001, ST06-002, ST06-004) are made with ST06-008 Hina (-4 cost) on a cost-4 Character.
- ST06-004, Q&A "the cost-0 Character is removed by a Counter before the Damage Step, Double Attack is lost": not tested. No scripted card can remove a cost-0 Character the opponent holds during my attack from their side with the cost reduction still active.
- ST06-002, ST07-004, ST07-005: with an unpayable cost the engine shows the "you may" question with only decline legal; the tests accept either that or no question.
- ST05-016/017 [Trigger] "up to 1 DON!!": the engine asks how many (0 or 1); tests answer through that mode choice.
