import type { CardScript } from '../../src/dsl.ts';

/** P-024 I'm Gonna Be King of the Pirates!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_024: CardScript = {
  "cardId": "P-024",
  "textHash": "091b7a0eb37d8a",
  "verified": {
    "source": "cards/overrides/P-024.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "main",
      "label": "[Main] Your Leader gains +1000 power for each of your Characters during this turn",
      "kind": "activate",
      "when": "main",
      "effect": [
        {
          "do": {
            "power": {
              "target": {
                "from": "leader",
                "owner": "you"
              },
              "amount": {
                "mul": [
                  {
                    "count": {
                      "from": "characters",
                      "owner": "you"
                    }
                  },
                  1000
                ]
              },
              "duration": "thisTurn"
            }
          }
        }
      ]
    },
    {
      "id": "trigger",
      "label": "[Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn",
      "kind": "trigger",
      "effect": [
        {
          "do": {
            "power": {
              "target": {
                "from": [
                  "leader",
                  "characters"
                ],
                "owner": "you",
                "pick": {
                  "upTo": 1
                }
              },
              "amount": 1000,
              "duration": "thisTurn"
            }
          }
        }
      ]
    }
  ],
  "rulings": [
    "reading: the Leader's bonus counts your Characters when the [Main] resolves (the Event is not a Character), fixed for the turn"
  ]
};
