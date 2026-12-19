import type { CardScript } from '../../src/dsl.ts';

/** ST14-015 Gum-Gum Diable Three-Swords Style Mouten Jet Six Hundred Pound Phoenix Cannon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_015: CardScript = {
  "cardId": "ST14-015",
  "textHash": "0f1ab037c370be",
  "verified": {
    "source": "cards/overrides/ST14-015.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "main",
      "label": "Up to 1 of your Leader or Character cards gains +3000 power during this turn; then, if you have a Character with a cost of 8 or more, K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      "kind": "activate",
      "when": "main",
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
              "amount": 3000,
              "duration": "thisTurn"
            }
          }
        },
        {
          "if": {
            "exists": {
              "from": "characters",
              "owner": "you",
              "filter": {
                "cost": {
                  "gte": 8
                }
              }
            }
          },
          "then": [
            {
              "do": {
                "ko": {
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
          ]
        }
      ]
    },
    {
      "id": "trigger",
      "label": "If you have a Character with a cost of 8 or more, K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      "kind": "trigger",
      "effect": [
        {
          "if": {
            "exists": {
              "from": "characters",
              "owner": "you",
              "filter": {
                "cost": {
                  "gte": 8
                }
              }
            }
          },
          "then": [
            {
              "do": {
                "ko": {
                  "from": "characters",
                  "owner": "opponent",
                  "filter": {
                    "cost": {
                      "lte": 5
                    }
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
  ]
};
