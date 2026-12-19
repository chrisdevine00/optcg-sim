import type { CardScript } from '../../src/dsl.ts';

/** ST12-010 Emporio.Ivankov. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_010: CardScript = {
  "cardId": "ST12-010",
  "textHash": "10819a6e9338e3",
  "verified": {
    "source": "cards/overrides/ST12-010.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "Reveal 1 card from the top of your deck and play up to 1 Character card with a cost of 2; then place the rest at the top or bottom of your deck",
      "kind": "auto",
      "when": [
        "onPlay"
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
              }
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
    },
    {
      "id": "when-attacking",
      "label": "[Once Per Turn] Draw 1 card if you have 6 or less cards in your hand",
      "kind": "auto",
      "when": [
        "whenAttacking"
      ],
      "oncePerTurn": true,
      "effect": [
        {
          "if": {
            "cmp": [
              {
                "hand": "you"
              },
              "<=",
              6
            ]
          },
          "then": [
            {
              "do": {
                "draw": 1
              }
            }
          ]
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST12 Q5 (ST12-010): the only card the [On Play] can play is the revealed card, never a cost-2 Character from the hand",
    "QA-ST12 Q6 (ST12-010): \"the rest\" is the revealed card when it was not played; it goes to the top or bottom as the player chooses"
  ]
};
