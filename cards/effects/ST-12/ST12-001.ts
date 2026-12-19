import type { CardScript } from '../../src/dsl.ts';

/** ST12-001 Roronoa Zoro & Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_001: CardScript = {
  "cardId": "ST12-001",
  "textHash": "063207148ff36a",
  "verified": {
    "source": "cards/overrides/ST12-001.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[DON!! x1][Once Per Turn] You may return 1 of your Characters with a cost of 2 or more to the owner's hand: set up to 1 of your Characters with 7000 power or less as active",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "oncePerTurn": true,
      "conditions": [
        {
          "donGiven": 1
        }
      ],
      "cost": [
        {
          "move": {
            "from": "characters",
            "owner": "you",
            "filter": {
              "cost": {
                "gte": 2
              }
            },
            "pick": {
              "exactly": 1
            }
          },
          "to": {
            "zone": "hand"
          }
        }
      ],
      "effect": [
        {
          "do": {
            "setActive": {
              "from": "characters",
              "owner": "you",
              "filter": {
                "power": {
                  "lte": 7000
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
  ],
  "rulings": [
    "QA-ST12 Q1 (ST12-001): the 7000 limit is the Character's current power, given DON!! included; a base-7000 Character with +1000 from a DON!! card cannot be chosen"
  ]
};
