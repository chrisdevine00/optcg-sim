import type { CardScript } from '../../src/dsl.ts';

/** P-037 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_037: CardScript = {
  "cardId": "P-037",
  "textHash": "11e516aa4aeea0",
  "verified": {
    "source": "cards/overrides/P-037.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[When Attacking] If you have 2 or more rested Characters, this Character gains +1000 power during this turn",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "effect": [
        {
          "if": {
            "cmp": [
              {
                "count": {
                  "from": "characters",
                  "owner": "you",
                  "filter": {
                    "state": "rested"
                  }
                }
              },
              ">=",
              2
            ]
          },
          "then": [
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
            }
          ]
        }
      ]
    }
  ],
  "rulings": [
    "reading: the attacker is rested by attacking and counts toward the 2 (as OP07-034 counts itself), read when [When Attacking] resolves"
  ]
};
