import type { CardScript } from '../../src/dsl.ts';

/** P-034 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_034: CardScript = {
  "cardId": "P-034",
  "textHash": "01247a1806f363",
  "verified": {
    "source": "cards/overrides/P-034.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "power",
      "label": "[DON!! x1] [Your Turn] If you have 2 or less Life cards, this Character gains +2000 power",
      "kind": "permanent",
      "conditions": [
        {
          "donGiven": 1
        },
        {
          "yourTurn": true
        },
        {
          "cmp": [
            {
              "life": "you"
            },
            "<=",
            2
          ]
        }
      ],
      "apply": [
        {
          "power": {
            "target": {
              "from": "self",
              "owner": "you"
            },
            "amount": 2000
          }
        }
      ]
    }
  ]
};
