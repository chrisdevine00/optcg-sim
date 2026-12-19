# OP-02 group 4: independent test disagreements

Start: Sat Dec 19 15:33:08 EST 2026
End: Sat Dec 19 15:49:00 EST 2026

Cards: OP02-075, 076, 078, 079, 082, 083, 085, 086, 087, 089, 090, 091, 092, 094, 095, 096, 098, 099.

No disagreements. All 195 independent tests pass against the scripts on `cards/OP-02`.

Notes for the reviewer:

- `cards/effects/OP-02/index.ts` and `cards/effects/registry.ts` on `cards/OP-02` are stale (the group 4
  scripts exist but are not listed), so none of these cards' effects load until `npm run cards:effects-index`
  is run. I ran it locally to test and did not commit the regenerated files.
- OP02-095 Onigumo: no Character has a printed cost of 0, so the tests make one with OP02-096 Kuzan.
- OP02-085 Magellan: the "K.O.'d on my own turn" case cannot be set up (a Character that attacks is
  never K.O.'d by losing the battle), so only the opponent's-turn K.O. and the survives case are tested.

## Resolved (fix round, 2026-12-19)

The stale `cards/effects/OP-02/index.ts` and `registry.ts` noted above are current at the head (`npm run cards:effects-index` changes nothing), so every group 4 script loads.
