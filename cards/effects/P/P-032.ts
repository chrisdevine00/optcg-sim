import type { CardScript } from '../../src/dsl.ts';

/** P-032 Sengoku. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_032: CardScript = {
  "cardId": "P-032",
  "textHash": "1a45ca495ba9d6",
  "verified": {
    "source": "cards/overrides/P-032.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "abilities": [
    {
      "id": "cost-down",
      "label": "[DON!! x1] [Your Turn] Give all of your opponent's Characters -2 cost",
      "kind": "permanent",
      "conditions": [
        {
          "donGiven": 1
        },
        {
          "yourTurn": true
        }
      ],
      "apply": [
        {
          "cost": {
            "target": {
              "from": "characters",
              "owner": "opponent"
            },
            "amount": -2
          }
        }
      ]
    }
  ],
  "rulings": [
    "QA-PROMO Q17: only Characters on the field (not the trash or hand)",
    "QA-PROMO Q18: the reduction ends with the permanent, the cost comes back (a further -2 from another effect stays)"
  ]
};
