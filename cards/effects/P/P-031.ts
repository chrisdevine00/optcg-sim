import type { CardScript } from '../../src/dsl.ts';

/** P-031 Uta. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_031: CardScript = {
  "cardId": "P-031",
  "textHash": "06b43c458b3482",
  "verified": {
    "source": "cards/overrides/P-031.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "effect": [
        {
          "do": {
            "addDon": [
              {
                "n": 1,
                "state": "rested",
                "upTo": true
              }
            ]
          }
        }
      ]
    }
  ]
};
