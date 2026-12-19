import type { CardScript } from '../../src/dsl.ts';

/** ST12-008 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_008: CardScript = {
  "cardId": "ST12-008",
  "textHash": "0ba4d2f0801427",
  "verified": {
    "source": "cards/overrides/ST12-008.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[DON!! x1] Rest up to 1 of your opponent's Characters with a cost of 6 or less",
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
            "rest": {
              "from": "characters",
              "owner": "opponent",
              "filter": {
                "cost": {
                  "lte": 6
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
