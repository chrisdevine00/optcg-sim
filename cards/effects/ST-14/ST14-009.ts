import type { CardScript } from '../../src/dsl.ts';

/** ST14-009 Franky. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_009: CardScript = {
  "cardId": "ST14-009",
  "textHash": "1f580a9ae4e640",
  "verified": {
    "source": "cards/overrides/ST14-009.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "guard",
      "label": "[DON!! x1][Opponent's Turn] If you have a Character with a cost of 6 or more, this Character cannot be K.O.'d by your opponent's effects and gains +2000 power",
      "kind": "permanent",
      "conditions": [
        {
          "donGiven": 1
        },
        {
          "opponentsTurn": true
        },
        {
          "exists": {
            "from": "characters",
            "owner": "you",
            "filter": {
              "cost": {
                "gte": 6
              }
            }
          }
        }
      ],
      "apply": [
        {
          "restrict": {
            "target": {
              "from": "self",
              "owner": "you"
            },
            "what": {
              "cannotBeKOd": {
                "cause": "opponentEffect"
              }
            }
          }
        },
        {
          "power": {
            "target": {
              "from": "self",
              "owner": "you"
            },
            "amount": 2000
          }
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST14 Q7 (ST14-009): this Character itself counts toward \"a Character with a cost of 6 or more\""
  ]
};
