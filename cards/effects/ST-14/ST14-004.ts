import type { CardScript } from '../../src/dsl.ts';

/** ST14-004 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_004: CardScript = {
  "cardId": "ST14-004",
  "textHash": "16d8a884232669",
  "verified": {
    "source": "cards/overrides/ST14-004.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "activate",
      "label": "[Once Per Turn] Up to 1 of your black {Straw Hat Crew} Characters gains +2 cost until the end of your opponent's next turn",
      "kind": "activate",
      "when": "activateMain",
      "oncePerTurn": true,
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
