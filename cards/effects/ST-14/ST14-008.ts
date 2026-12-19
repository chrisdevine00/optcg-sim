import type { CardScript } from '../../src/dsl.ts';

/** ST14-008 Haredas. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_008: CardScript = {
  "cardId": "ST14-008",
  "textHash": "0fa7f8db1a1cb1",
  "verified": {
    "source": "cards/overrides/ST14-008.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "activate",
      "label": "You may rest this Character: up to 1 of your black {Straw Hat Crew} Characters gains +2 cost until the end of your opponent's next turn; then, if you have a Character with a cost of 8 or more, draw 1 card and trash 1 card from your hand",
      "kind": "activate",
      "when": "activateMain",
      "cost": [
        {
          "restSelf": true
        }
      ],
      "effect": [
        {
          "do": {
            "cost": {
              "target": {
                "from": "characters",
                "owner": "you",
                "filter": {
                  "all": [
                    {
                      "color": "Black"
                    },
                    {
                      "type": "Straw Hat Crew"
                    }
                  ]
                },
                "pick": {
                  "upTo": 1
                }
              },
              "amount": 2,
              "duration": "untilEndOfOpponentsNextTurn"
            }
          }
        },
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
                "draw": 1
              }
            },
            {
              "do": {
                "trashFromHand": {
                  "from": "hand",
                  "owner": "you",
                  "pick": {
                    "exactly": 1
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
    "reading R20: the +2 cost is given first, so the boosted Character counts toward the 8-cost condition of the \"then\" part (it is read when that part resolves)"
  ]
};
