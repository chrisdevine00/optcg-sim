import type { CardScript } from '../../src/dsl.ts';

/** P-035 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_035: CardScript = {
  "cardId": "P-035",
  "textHash": "07baecd4b980be",
  "verified": {
    "source": "cards/overrides/P-035.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[DON!! x1] [When Attacking] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 0",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "conditions": [
        {
          "donGiven": 1
        }
      ],
      "cost": [
        {
          "trash": {
            "from": "hand",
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
                  "eq": 0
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
};
