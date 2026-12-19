import type { CardScript } from '../../src/dsl.ts';

/** ST12-013 Zeff. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_013: CardScript = {
  "cardId": "ST12-013",
  "textHash": "19c61c0c3256fe",
  "verified": {
    "source": "cards/overrides/ST12-013.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "Look at 3 cards from the top of your deck and place them at the top or bottom of the deck in any order",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "effect": [
        {
          "do": {
            "lookAtTop": {
              "n": 3,
              "take": [],
              "rest": "topOrBottomAnyOrder"
            }
          }
        }
      ]
    },
    {
      "id": "when-attacking",
      "label": "Reveal 1 card from the top of your deck and play up to 1 Character card with a cost of 2 rested; then place the rest at the top or bottom of your deck",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "effect": [
        {
          "do": {
            "reveal": {
              "from": "deckTop",
              "n": 1,
              "bind": "revealed"
            }
          }
        },
        {
          "do": {
            "play": {
              "what": {
                "from": "deckTop",
                "owner": "you",
                "filter": {
                  "all": [
                    {
                      "ref": "revealed"
                    },
                    {
                      "category": [
                        "Character"
                      ]
                    },
                    {
                      "cost": {
                        "eq": 2
                      }
                    }
                  ]
                },
                "pick": {
                  "upTo": 1
                }
              },
              "rested": true
            }
          },
          "label": "played"
        },
        {
          "if": {
            "not": {
              "did": "played"
            }
          },
          "then": [
            {
              "do": {
                "lookAtTop": {
                  "n": 1,
                  "take": [],
                  "rest": "topOrBottomAnyOrder"
                }
              }
            }
          ]
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST12 Q5, Q6 (ST12-010, same wording): only the revealed card can be played, rested; \"the rest\" is the revealed card when it was not played"
  ]
};
