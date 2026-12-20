import type { CardScript } from '../../src/dsl.ts';

/** P-017 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_017: CardScript = {
  "cardId": "P-017",
  "textHash": "075a55eabd01e8",
  "verified": {
    "source": "cards/overrides/P-017.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "[On Play] Give up to 1 of your opponent's Characters -2000 power during this turn",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "effect": [
        {
          "do": {
            "power": {
              "target": {
                "from": "characters",
                "owner": "opponent",
                "pick": {
                  "upTo": 1
                }
              },
              "amount": -2000,
              "duration": "thisTurn"
            }
          }
        }
      ]
    }
  ]
};
