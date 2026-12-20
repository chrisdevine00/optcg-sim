import type { CardScript } from '../../src/dsl.ts';

/** P-027 General Franky. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_027: CardScript = {
  "cardId": "P-027",
  "textHash": "0f8ff7a3877e44",
  "verified": {
    "source": "cards/overrides/P-027.json (official promotion list, card text in cards/data)",
    "date": "2026-12-19"
  },
  "rules": [
    {
      "alsoNamed": [
        "Franky"
      ]
    }
  ],
  "abilities": [
    {
      "id": "opp-turn-power",
      "label": "[Opponent's Turn] All of your Characters with 3000 base power or less gain +1000 power",
      "kind": "permanent",
      "conditions": [
        {
          "opponentsTurn": true
        }
      ],
      "apply": [
        {
          "power": {
            "target": {
              "from": "characters",
              "owner": "you",
              "filter": {
                "basePower": {
                  "lte": 3000
                }
              }
            },
            "amount": 1000
          }
        }
      ]
    }
  ],
  "rulings": [
    "QA-PROMO Q14: \"base power\" is the printed power",
    "QA-PROMO Q15: two copies stack (+2000)",
    "the card is also named [Franky] for the rules; it counts itself only if its own base power (4000) qualifies, which it does not"
  ]
};
