import type { CardScript } from '../../src/dsl.ts';

/** ST14-016 I Have My Crew!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_016: CardScript = {
  "cardId": "ST14-016",
  "textHash": "179b05465dfdbb",
  "verified": {
    "source": "cards/overrides/ST14-016.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "main",
      "label": "Draw 1 card; then up to 1 of your Characters gains +3 cost until the end of your opponent's next turn",
      "kind": "activate",
      "when": "main",
      "effect": [
        {
          "do": {
            "draw": 1
          }
        },
        {
          "do": {
            "cost": {
              "target": {
                "from": "characters",
                "owner": "you",
                "pick": {
                  "upTo": 1
                }
              },
              "amount": 3,
              "duration": "untilEndOfOpponentsNextTurn"
            }
          }
        }
      ]
    },
    {
      "id": "trigger",
      "label": "K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      "kind": "trigger",
      "effect": [
        {
          "do": {
            "ko": {
              "from": "characters",
              "owner": "opponent",
              "filter": {
                "cost": {
                  "lte": 3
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
    "reading R20: given on your turn, the +3 cost lasts through your opponent's next turn; stacked costs add up"
  ]
};
