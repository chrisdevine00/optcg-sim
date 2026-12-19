import type { CardScript } from '../../src/dsl.ts';

/** ST12-003 Dracule Mihawk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_003: CardScript = {
  "cardId": "ST12-003",
  "textHash": "1273bc513fa0da",
  "verified": {
    "source": "cards/overrides/ST12-003.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "on-play",
      "label": "If you have 2 or less Characters, play up to 1 {Muggy Kingdom} type or <Slash> attribute Character with a cost of 4 or less other than [Dracule Mihawk] from your hand rested",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "effect": [
        {
          "if": {
            "cmp": [
              {
                "count": {
                  "from": "characters",
                  "owner": "you"
                }
              },
              "<=",
              2
            ]
          },
          "then": [
            {
              "do": {
                "play": {
                  "what": {
                    "from": "hand",
                    "owner": "you",
                    "filter": {
                      "all": [
                        {
                          "category": [
                            "Character"
                          ]
                        },
                        {
                          "any": [
                            {
                              "type": "Muggy Kingdom"
                            },
                            {
                              "attribute": "Slash"
                            }
                          ]
                        },
                        {
                          "cost": {
                            "lte": 4
                          }
                        },
                        {
                          "not": {
                            "name": "Dracule Mihawk"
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
              }
            }
          ]
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST12 Q2 (ST12-003): this Character counts itself, so with 3 Characters including it the effect does not play a card",
    "reading: the pick is asked at max 0 (no prompt depends on the hand)"
  ]
};
