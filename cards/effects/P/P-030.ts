import type { CardScript } from '../../src/dsl.ts';

/** P-030 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_030: CardScript = {
  "cardId": "P-030",
  "textHash": "09b5df174c3fa6",
  "verified": {
    "source": "cards/overrides/P-030.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "on-ko",
      "label": "[On K.O.] Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck",
      "kind": "auto",
      "when": [
        "onKO"
      ],
      "effect": [
        {
          "do": {
            "move": {
              "what": {
                "from": "characters",
                "owner": "any",
                "filter": {
                  "cost": {
                    "lte": 3
                  }
                },
                "pick": {
                  "upTo": 1
                }
              },
              "to": {
                "zone": "deck",
                "position": "bottom"
              }
            }
          }
        }
      ]
    }
  ],
  "rulings": [
    "QA-PROMO Q16: your own Characters may be chosen (owner any)"
  ]
};
