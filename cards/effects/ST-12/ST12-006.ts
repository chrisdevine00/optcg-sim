import type { CardScript } from '../../src/dsl.ts';

/** ST12-006 Yosaku & Johnny. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_006: CardScript = {
  "cardId": "ST12-006",
  "textHash": "1b5e1cd89aa71a",
  "verified": {
    "source": "cards/overrides/ST12-006.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "when-attacking",
      "label": "[DON!! x1] Choose one: rest up to 1 of your opponent's Characters with a cost of 2 or less; or K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less",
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
          "chooseOne": [
            [
              {
                "do": {
                  "rest": {
                    "from": "characters",
                    "owner": "opponent",
                    "filter": {
                      "cost": {
                        "lte": 2
                      }
                    },
                    "pick": {
                      "upTo": 1
                    }
                  }
                }
              }
            ],
            [
              {
                "do": {
                  "ko": {
                    "from": "characters",
                    "owner": "opponent",
                    "filter": {
                      "all": [
                        {
                          "state": "rested"
                        },
                        {
                          "cost": {
                            "lte": 2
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
          ],
          "labels": [
            "Rest up to 1 of your opponent's Characters with a cost of 2 or less",
            "K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less"
          ]
        }
      ]
    }
  ]
};
