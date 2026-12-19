import type { CardScript } from '../../src/dsl.ts';

/** ST14-011 Heracles. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_011: CardScript = {
  "cardId": "ST14-011",
  "textHash": "08709ae331fc21",
  "verified": {
    "source": "cards/overrides/ST14-011.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "activate",
      "label": "You may rest this Character: up to 1 of your black {Straw Hat Crew} Characters gains +2 cost until the end of your opponent's next turn",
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
        }
      ]
    }
  ],
  "rulings": [
    "reading R20: given on your turn, the +2 cost lasts through your opponent's next turn; stacked costs add up"
  ]
};
