import type { CardScript } from '../../src/dsl.ts';

/** ST14-002 Usopp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_002: CardScript = {
  "cardId": "ST14-002",
  "textHash": "16349925ee7dd6",
  "verified": {
    "source": "cards/overrides/ST14-002.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[DON!! x1] If you have a Character with a cost of 8 or more, K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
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
          "if": {
            "exists": {
              "from": "characters",
              "owner": "you",
              "filter": {
                "cost": {
                  "gte": 8
                }
              }
            }
          },
          "then": [
            {
              "do": {
                "ko": {
                  "from": "characters",
                  "owner": "opponent",
                  "filter": {
                    "cost": {
                      "lte": 4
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
    }
  ],
  "rulings": [
    "QA-ST14 Q3 (ST14-002): this Character itself counts toward \"a Character with a cost of 8 or more\""
  ]
};
