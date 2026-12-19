import type { CardScript } from '../../src/dsl.ts';

/** OP07-113 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_113: CardScript = {
  cardId: 'OP07-113',
  textHash: '115a3740a42df2',
  verified: {
    source: 'cards/overrides/OP07-113.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label:
        "If your Leader has the {Egghead} type, rest up to 1 of the opponent's Leader or Character cards",
      effect: [
        {
          if: {
            leader: {
              type: 'Egghead',
            },
          },
          then: [
            {
              do: {
                rest: {
                  from: ['leader', 'characters'],
                  owner: 'opponent',
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
