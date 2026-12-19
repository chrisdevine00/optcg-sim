# OP-05 independent tests, group 1: disagreements

Start: Fri Dec 18 21:56:04 EST 2026
End: Fri Dec 18 22:09:30 EST 2026

None. All 23 cards (OP05-002 to 011, 014 to 023, 025 to 027) pass; no `it.fails` was needed.

Coverage gap (not a disagreement): OP05-009 Toh-Toh's "draw 1" branch (Leader at 0 power or less) has no
test. The only way to get there is a -10000 [Trigger] (OP01-026, OP03-019), and those cards are not
scripted yet, so the Trigger cannot be activated. The no-draw side and stats are tested.
