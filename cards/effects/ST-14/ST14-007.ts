import type { CardScript } from '../../src/dsl.ts';

/** ST14-007 Nico Robin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_007: CardScript = {
  "cardId": "ST14-007",
  "textHash": "099e7de8586b5d",
  "verified": {
    "source": "cards/overrides/ST14-007.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "trigger-on",
      "label": "If you have a Character with a cost of 8 or more, give up to 1 of your opponent's Characters -5 cost during this turn",
      "kind": "auto",
      "when": [
        "onPlay",
        "whenAttacking"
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
                "cost": {
                  "target": {
                    "from": "characters",
                    "owner": "opponent",
                    "pick": {
                      "upTo": 1
                    }
                  },
                  "amount": -5,
                  "duration": "thisTurn"
                }
              }
            }
          ]
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST14 Q6 (ST14-007): this Character itself counts toward \"a Character with a cost of 8 or more\""
  ]
};
