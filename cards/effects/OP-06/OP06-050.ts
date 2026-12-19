import type { CardScript } from '../../src/dsl.ts';

/** OP06-050 Tashigi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_050: CardScript = {
  cardId: 'OP06-050',
  textHash: '157fbe70f01f8b',
  verified: {
    source: 'cards/overrides/OP06-050.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 {Navy} card other than [Tashigi] and add it to your hand; the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { all: [{ type: 'Navy' }, { not: { name: 'Tashigi' } }] },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
};
