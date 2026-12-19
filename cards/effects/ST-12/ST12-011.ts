import type { CardScript } from '../../src/dsl.ts';

/** ST12-011 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_011: CardScript = {
  "cardId": "ST12-011",
  "textHash": "0b2bf44351422e",
  "verified": {
    "source": "cards/overrides/ST12-011.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[DON!! x1] If you have 5 or less cards in your hand, this Character gains +2000 power until the start of your next turn",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "conditions": [
        {
          "donGiven": 1
        }
      ],
      "effect": [
        {
          "if": {
            "cmp": [
              {
                "hand": "you"
              },
              "<=",
              5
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
                  "amount": 2000,
                  "duration": "untilStartOfYourNextTurn"
                }
              }
            }
          ]
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST12 Q3 (ST12-011): the +2000 is kept when the hand grows to 6 or more afterwards",
    "QA-ST12 Q4 (ST12-011): two activations in one turn stack to +4000"
  ]
};
