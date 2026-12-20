import type { CardScript } from '../../src/dsl.ts';

/** P-020 Helmeppo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_020: CardScript = {
  "cardId": "P-020",
  "textHash": "084d69f5dbe78b",
  "verified": {
    "source": "cards/overrides/P-020.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "[On Play] Up to 1 of your Leader or Character cards gains +1000 power during this turn",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "effect": [
        {
          "do": {
            "power": {
              "target": {
                "from": [
                  "leader",
                  "characters"
                ],
                "owner": "you",
                "pick": {
                  "upTo": 1
                }
              },
              "amount": 1000,
              "duration": "thisTurn"
            }
          }
        }
      ]
    }
  ]
};
