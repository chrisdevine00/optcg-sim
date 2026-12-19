import type { CardScript } from '../../src/dsl.ts';

/** ST14-006 Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_006: CardScript = {
  "cardId": "ST14-006",
  "textHash": "11f3da2687a2ce",
  "verified": {
    "source": "cards/overrides/ST14-006.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "keywords": [
    "Blocker"
  ],
  "abilities": [
    {
      "id": "on-play",
      "label": "If you have 6 or less cards in your hand and a Character with a cost of 8 or more, draw 1 card",
      "kind": "auto",
      "when": [
        "onPlay"
      ],
      "effect": [
        {
          "if": {
            "all": [
              {
                "cmp": [
                  {
                    "hand": "you"
                  },
                  "<=",
                  6
                ]
              },
              {
                "exists": {
                  "from": "characters",
                  "owner": "you",
                  "filter": {
                    "cost": {
                      "gte": 8
                    }
                  }
                }
              }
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
  ]
};
