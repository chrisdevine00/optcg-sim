import type { CardScript } from '../../src/dsl.ts';

/** ST12-007 Rika. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_007: CardScript = {
  "cardId": "ST12-007",
  "textHash": "07b47b00840bb6",
  "verified": {
    "source": "cards/overrides/ST12-007.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "(2) If your opponent has 3 or more Life cards, set up to 1 of your <Slash> Characters with a cost of 4 or less as active",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "cost": [
        {
          "restDon": 2
        }
      ],
      "effect": [
        {
          "if": {
            "cmp": [
              {
                "life": "opponent"
              },
              ">=",
              3
            ]
          },
          "then": [
            {
              "do": {
                "setActive": {
                  "from": "characters",
                  "owner": "you",
                  "filter": {
                    "all": [
                      {
                        "attribute": "Slash"
                      },
                      {
                        "cost": {
                          "lte": 4
                        }
                      }
                    ]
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
    }
  ],
  "rulings": [
    "reading: the Life condition is read when the effect resolves, after the 2 DON!! are rested; the rest is paid even if the condition fails"
  ]
};
