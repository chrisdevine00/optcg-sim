import type { CardScript } from '../../src/dsl.ts';

/** ST12-002 Kuina. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_002: CardScript = {
  "cardId": "ST12-002",
  "textHash": "1ceef2148b1c37",
  "verified": {
    "source": "cards/overrides/ST12-002.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "activate",
      "label": "You may rest this Character: rest up to 1 of your opponent's Characters with a cost of 4 or less",
      "kind": "activate",
      "when": "activateMain",
      "cost": [
        {
          "restSelf": true
        }
      ],
      "effect": [
        {
          "do": {
            "rest": {
              "from": "characters",
              "owner": "opponent",
              "filter": {
                "cost": {
                  "lte": 4
                }
              },
              "pick": {
                "upTo": 1
              }
            }
          }
        }
      ]
    },
    {
      "id": "trigger",
      "label": "Play this card",
      "kind": "trigger",
      "effect": [
        {
          "do": {
            "play": {
              "what": {
                "from": "self",
                "owner": "you"
              }
            }
          }
        }
      ]
    }
  ]
};
