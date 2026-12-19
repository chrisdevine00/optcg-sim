import type { CardScript } from '../../src/dsl.ts';

/** ST12-012 Charlotte Pudding. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST12_012: CardScript = {
  "cardId": "ST12-012",
  "textHash": "1bb188c03ebfce",
  "verified": {
    "source": "cards/overrides/ST12-012.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "activate",
      "label": "Return this Character to the owner's hand",
      "kind": "activate",
      "when": "activateMain",
      "effect": [
        {
          "do": {
            "move": {
              "what": {
                "from": "characters",
                "owner": "you",
                "filter": {
                  "isSelf": true
                },
                "pick": {
                  "exactly": 1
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
  ],
  "rulings": [
    "reading R7: no cost and no Once Per Turn; the Character returns by your own effect and its given DON!! go to the cost area rested"
  ]
};
