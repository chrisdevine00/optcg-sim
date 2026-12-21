# Disagreements, held group B (OP09-081, OP12-020, OP13-003, OP15-022)

Started: Mon Dec 21 15:09:51 EST 2026
Ended: Mon Dec 21 15:17:05 EST 2026

- OP12-020 Roronoa Zoro, test "activating before any battle does nothing: Leader unchanged, and no attack restriction applies": the text reads "If this Leader battles your opponent's Character during this turn, set this Leader as active. Then, this Leader cannot attack ..."; with no battle yet, the set-active step does not happen, so the "Then" restriction should not apply either (judgement call on "Then"). The engine applied the restriction anyway: Zoro could no longer attack a rested base-cost-3 Character after the empty activation.
