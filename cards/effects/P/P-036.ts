import type { CardScript } from '../../src/dsl.ts';

/** P-036 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_036: CardScript = {
  "cardId": "P-036",
  "textHash": "0aa9a4b580ce60",
  "verified": {
    "source": "cards/overrides/P-036.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: This Character and up to 1 of your Leader gain +1000 power during this turn",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "cost": [
        {
          "lifeToHand": {
            "from": "topOrBottom",
            "n": 1
          }
        }
      ],
      "effect": [
        {
          "do": {
            "power": {
              "target": {
                "from": "self",
                "owner": "you"
              },
              "amount": 1000,
              "duration": "thisTurn"
            }
          }
        },
        {
          "do": {
            "power": {
              "target": {
                "from": "leader",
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
    "QA-PROMO Q20: this Character and the Leader both gain +1000",
    "QA-PROMO Q21: the Character's +1000 is not optional: once the cost is paid it applies; \"up to 1\" applies only to the Leader"
  ]
};
