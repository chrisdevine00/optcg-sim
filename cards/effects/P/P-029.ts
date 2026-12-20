import type { CardScript } from '../../src/dsl.ts';

/** P-029 Bartolomeo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_029: CardScript = {
  "cardId": "P-029",
  "textHash": "1c77efd8f86ad0",
  "verified": {
    "source": "cards/overrides/P-029.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "end-of-turn",
      "label": "[End of Your Turn] You may rest this Character: Set up to 1 of your {FILM} type Characters other than [Bartolomeo] as active",
      "kind": "auto",
      "when": [
        "endOfYourTurn"
      ],
      "cost": [
        {
          "restSelf": true
        }
      ],
      "effect": [
        {
          "do": {
            "setActive": {
              "from": "characters",
              "owner": "you",
              "filter": {
                "all": [
                  {
                    "type": "FILM"
                  },
                  {
                    "not": {
                      "name": "Bartolomeo"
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
    }
  ]
};
