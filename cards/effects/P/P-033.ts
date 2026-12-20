import type { CardScript } from '../../src/dsl.ts';

/** P-033 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_033: CardScript = {
  "cardId": "P-033",
  "textHash": "15d4b1d30926ec",
  "verified": {
    "source": "cards/overrides/P-033.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "activate",
      "label": "[Activate: Main] You may place this Character at the bottom of the owner's deck: Draw 1 card",
      "kind": "activate",
      "when": "activateMain",
      "cost": [
        {
          "move": {
            "from": "self",
            "owner": "you",
            "pick": {
              "exactly": 1
            }
          },
          "to": {
            "zone": "deck",
            "position": "bottom"
          }
        }
      ],
      "effect": [
        {
          "do": {
            "draw": 1
          }
        }
      ]
    }
  ],
  "rulings": [
    "QA-PROMO Q19: with 1 card in the deck the cost puts this Character under it (2 cards), then you draw 1: the deck never reaches 0, no loss"
  ]
};
