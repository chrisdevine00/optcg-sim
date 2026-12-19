import type { CardScript } from '../../src/dsl.ts';

/** ST14-012 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST14_012: CardScript = {
  "cardId": "ST14-012",
  "textHash": "031f0703a3ce54",
  "verified": {
    "source": "cards/overrides/ST14-012.json (Limitless page, cross-checked 2026-11-24)",
    "date": "2026-11-24"
  },
  "abilities": [
    {
      "id": "rush",
      "label": "If you have a Character with a cost of 10 or more, this Character gains [Rush]",
      "kind": "permanent",
      "conditions": [
        {
          "exists": {
            "from": "characters",
            "owner": "you",
            "filter": {
              "cost": {
                "gte": 10
              }
            }
          }
        }
      ],
      "apply": [
        {
          "grant": {
            "target": {
              "from": "self",
              "owner": "you"
            },
            "keyword": "Rush"
          }
        }
      ]
    }
  ],
  "rulings": [
    "QA-ST14 Q8 (ST14-012): this Character itself counts toward \"a Character with a cost of 10 or more\""
  ]
};
