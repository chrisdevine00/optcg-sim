import type { CardScript } from '../../src/dsl.ts';

/** P-026 Morgan. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_026: CardScript = {
  "cardId": "P-026",
  "textHash": "17054b4667a72d",
  "verified": {
    "source": "cards/overrides/P-026.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[When Attacking] Give up to 1 of your opponent's Characters -3 cost during this turn",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "effect": [
        {
          "do": {
            "cost": {
              "target": {
                "from": "characters",
                "owner": "opponent",
                "pick": {
                  "upTo": 1
                }
              },
              "amount": -3,
              "duration": "thisTurn"
            }
          }
        }
      ]
    }
  ]
};
