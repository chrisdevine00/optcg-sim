import type { CardScript } from '../../src/dsl.ts';

/** P-038 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_038: CardScript = {
  "cardId": "P-038",
  "textHash": "03768a0c3587d7",
  "verified": {
    "source": "cards/overrides/P-038.json (Limitless page, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "[On Play] You may rest your 1 Leader: K.O. up to 1 of your opponent's Characters with a cost of 1 or less",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "cost": [
        {
          "rest": {
            "from": "leader",
            "owner": "you",
            "pick": {
              "exactly": 1
            }
          }
        }
      ],
      "effect": [
        {
          "do": {
            "ko": {
              "from": "characters",
              "owner": "opponent",
              "filter": {
                "cost": {
                  "lte": 1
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
    "reading (audit R12): the cost needs an active Leader; with a rested Leader the cost cannot be paid and nothing is K.O.'d. Types left as in the data (open, see the scripting doc)"
  ]
};
