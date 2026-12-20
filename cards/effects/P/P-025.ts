import type { CardScript } from '../../src/dsl.ts';

/** P-025 Smoker. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_025: CardScript = {
  "cardId": "P-025",
  "textHash": "1b4c222f9af79d",
  "verified": {
    "source": "cards/overrides/P-025.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "guard",
      "label": "[DON!! x1] This Character cannot be K.O.'d in battle by Characters without the <Special> attribute",
      "kind": "permanent",
      "conditions": [
        {
          "donGiven": 1
        }
      ],
      "apply": [
        {
          "restrict": {
            "target": {
              "from": "self",
              "owner": "you"
            },
            "what": {
              "cannotBeKOd": {
                "cause": "battle",
                "by": {
                  "all": [
                    {
                      "category": [
                        "Character"
                      ]
                    },
                    {
                      "not": {
                        "attribute": "Special"
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      ]
    }
  ],
  "rulings": [
    "reading (audit R8): only Characters without <Special> are named, so a Leader of any attribute still K.O.s it in battle; a granted <Special> counts; effects can still K.O. it"
  ]
};
