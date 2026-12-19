import type { CardScript } from '../../src/dsl.ts';

/** ST12-017 Plastic Surgery Shot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_017: CardScript = {
  "cardId": "ST12-017",
  "textHash": "0a63c18dd4629f",
  "verified": {
    "source": "cards/overrides/ST12-017.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "counter",
      "label": "Up to 1 of your Leader or Character cards gains +2000 power during this battle; then reveal 1 card from the top of your deck, play up to 1 Character card with a cost of 2 and place the rest at the top or bottom of your deck",
      "kind": "activate",
      "when": "counter",
      "effect": [
        {
          "do": {
            "power": {
              "target": {
                "from": [
                  "leader",
                  "characters"
                ],
                "owner": "you",
                "pick": {
                  "upTo": 1
                }
              },
              "amount": 2000,
              "duration": "battle"
            }
          }
        },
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
    }
  ],
  "rulings": [
    "reading: as OP06-057, the same reveal-and-play text; \"the rest\" is the revealed card when it was not played (QA-ST12 Q6 of ST12-010)"
  ]
};
