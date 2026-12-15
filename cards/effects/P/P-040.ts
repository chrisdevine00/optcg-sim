import type { CardScript } from '../../src/dsl.ts';

/** P-040 Kaido. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_040: CardScript = {
  cardId: 'P-040',
  textHash: '1ec481af944a44',
  verified: {
    source: 'cards/overrides/P-040.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'no-ko',
      label:
        "While your opponent has 10 DON!! cards on their field, this Character cannot be K.O.'d",
      kind: 'permanent',
      conditions: [
        {
          cmp: [
            {
              donOnField: 'opponent',
            },
            '>=',
            10,
          ],
        },
      ],
      apply: [
        {
          restrict: {
            target: {
              from: 'self',
              owner: 'you',
            },
            what: 'cannotBeKOd',
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-PROMO P-040: not K.O.'d by effects nor in battle (RL-14)",
    "QA-PROMO P-040: read when the K.O. happens, so an opponent who returned DON!! as that effect's cost can K.O. it",
  ],
};
