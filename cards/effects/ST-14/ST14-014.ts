import type { CardScript } from '../../src/dsl.ts';

/** ST14-014 Gum-Gum Giant Rifle. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_014: CardScript = {
  "cardId": "ST14-014",
  "textHash": "15f5ee1fb3dfce",
  "verified": {
    "source": "cards/overrides/ST14-014.json (Limitless page, cross-checked 2026-12-18)",
    "date": "2026-12-18"
  },
  "abilities": [
    {
      "id": "counter",
      "label": "If you have a Character with a cost of 8 or more, up to 1 of your Leader or Character cards gains +3000 power during this battle",
      "kind": "activate",
      "when": "counter",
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
                  "duration": "battle"
                }
              }
            }
          ]
        }
      ]
    },
    {
      "id": "trigger",
      "label": "Add up to 1 of your Character cards with a cost of 2 or less from your trash to your hand",
      "kind": "trigger",
      "effect": [
        {
          "do": {
            "move": {
              "what": {
                "from": "trash",
                "owner": "you",
                "filter": {
                  "all": [
                    {
                      "category": [
                        "Character"
                      ]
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
              },
              "to": {
                "zone": "hand"
              }
            }
          }
        }
      ]
    }
  ]
};
