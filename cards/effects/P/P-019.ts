import type { CardScript } from '../../src/dsl.ts';

/** P-019 Bepo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_019: CardScript = {
  "cardId": "P-019",
  "textHash": "0b4ea7b5de0cab",
  "verified": {
    "source": "cards/overrides/P-019.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 3000 power or less",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "conditions": [
        {
          "donGiven": 1
        }
      ],
      "effect": [
        {
          "do": {
            "ko": {
              "from": "characters",
              "owner": "opponent",
              "filter": {
                "power": {
                  "lte": 3000
                }
              },
              "pick": {
                "upTo": 1
              }
            }
          }
        }
      ]
    }
  ]
};
