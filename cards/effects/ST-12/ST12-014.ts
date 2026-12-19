import type { CardScript } from '../../src/dsl.ts';

/** ST12-014 Duval. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_014: CardScript = {
  "cardId": "ST12-014",
  "textHash": "05a945d99833fa",
  "verified": {
    "source": "cards/overrides/ST12-014.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "keywords": [
    "Blocker"
  ],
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
    }
  ]
};
