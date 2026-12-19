import type { CardScript } from '../../src/dsl.ts';

/** ST14-001 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_001: CardScript = {
  "cardId": "ST14-001",
  "textHash": "103de86263e8fb",
  "verified": {
    "source": "cards/overrides/ST14-001.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "cost",
      "label": "[DON!! x1] All of your Characters gain +1 cost",
      "kind": "permanent",
      "conditions": [
        {
          "donGiven": 1
        }
      ],
      "apply": [
        {
          "cost": {
            "target": {
              "from": "characters",
              "owner": "you"
            },
            "amount": 1
          }
        }
      ]
    },
    {
      "id": "power",
      "label": "[DON!! x1] If you have a Character with a cost of 8 or more, this Leader gains +1000 power",
      "kind": "permanent",
      "conditions": [
        {
          "donGiven": 1
        },
        {
          "exists": {
            "from": "characters",
            "owner": "you",
            "filter": {
              "cost": {
                "gte": 8
              }
            }
          }
        }
      ],
      "apply": [
        {
          "power": {
            "target": {
              "from": "self",
              "owner": "you"
            },
            "amount": 1000
          }
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST14 Q1 (ST14-001): the +1 cost is on Characters on your field only, not in hand or trash",
    "QA-ST14 Q2 (ST14-001): the +1000 power is a live condition and ends when no Character with a cost of 8 or more remains",
    "QA-ST14 Q5 (ST14-003): the +1 cost counts toward the cost thresholds of other cards (the cost layer is read before the power and keyword layers)"
  ]
};
