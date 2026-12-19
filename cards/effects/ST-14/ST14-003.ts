import type { CardScript } from '../../src/dsl.ts';

/** ST14-003 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_003: CardScript = {
  "cardId": "ST14-003",
  "textHash": "18aa3ecec6c84f",
  "verified": {
    "source": "cards/overrides/ST14-003.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "If you have a Character with a cost of 6 or more, K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "effect": [
        {
          "if": {
            "exists": {
              "from": "characters",
              "owner": "you",
              "filter": {
                "cost": {
                  "gte": 6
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
                      "lte": 5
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
    "QA-ST14 Q4 (ST14-003): this Character itself counts toward \"a Character with a cost of 6 or more\"",
    "QA-ST14 Q5 (ST14-003): with ST14-001 and a DON!! card given, the +1 cost makes this Character a 6-cost Character, so its own [On Play] works with no other Character"
  ]
};
