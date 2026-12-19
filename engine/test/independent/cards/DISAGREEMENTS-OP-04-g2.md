# OP-04 independent tests, group 2: disagreements

Start: Sat Dec 19 11:13:55 EST 2026
End: Sat Dec 19 11:32:46 EST 2026

No disagreements found. Every test for OP04-021 to OP04-043 (group 2) and OP04-119 passes against the scripts.

Notes on the test setup (not script faults):
- The OP-03 Marco text of the OP04-024 Q&A has no engine effect in this branch, so the same shape is tested with EB01-049 T-Bone.
- Multi-target picks must follow the engine's offered order (not instance-id order); the helper `pickMany` does that.
