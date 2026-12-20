import type { CardScript } from '../../src/dsl.ts';

/** P-039 Bellamy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_039: CardScript = {
  "cardId": "P-039",
  "textHash": "1c3b3e81a27460",
  "verified": {
    "source": "cards/overrides/P-039.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "keywords": [
    "Banish"
  ],
  "abilities": [
    {
      "id": "power",
      "label": "[DON!! x2] If you have 0 Life cards, this Character gains +2000 power",
      "kind": "permanent",
      "conditions": [
        {
          "donGiven": 2
        },
        {
          "cmp": [
            {
              "life": "you"
            },
            "=",
            0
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
