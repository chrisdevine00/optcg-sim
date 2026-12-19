import type { CardScript } from '../../src/dsl.ts';

/** ST12-016 Lion Strike. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_016: CardScript = {
  "cardId": "ST12-016",
  "textHash": "19f32c5ea8087f",
  "verified": {
    "source": "cards/overrides/ST12-016.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "main",
      "label": "Rest up to 1 of your opponent's Leader or Character cards with a cost of 4 or less",
      "kind": "activate",
      "when": [
        "main",
        "counter"
      ],
      "effect": [
        {
          "do": {
            "rest": {
              "from": [
                "leader",
                "characters"
              ],
              "owner": "opponent",
              "filter": {
                "any": [
                  {
                    "category": [
                      "Leader"
                    ]
                  },
                  {
                    "cost": {
                      "lte": 4
                    }
                  }
                ]
              },
              "pick": {
                "upTo": 1
              }
            }
          }
        }
      ]
    },
    {
      "id": "trigger",
      "label": "Activate this card's [Main] effect",
      "kind": "trigger",
      "effect": [
        {
          "do": {
            "activate": {
              "ability": "main",
              "of": "self"
            }
          }
        }
      ]
    }
  ],
  "rulings": [
    "M6b-Q48 (as OP10-035): a Leader has no printed cost and is always eligible for a \"cost of N or less\" limit"
  ]
};
