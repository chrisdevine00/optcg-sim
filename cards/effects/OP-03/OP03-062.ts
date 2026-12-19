import type { CardScript } from '../../src/dsl.ts';

/** OP03-062 Kokoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_062: CardScript = {
  cardId: 'OP03-062',
  textHash: '10d1f624662dd3',
  verified: {
    source:
      'cards/overrides/OP03-062.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 {Water Seven} card other than [Kokoro] and add it to your hand; the rest at the bottom in any order',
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
                  filter: { all: [{ type: 'Water Seven' }, { not: { name: 'Kokoro' } }] },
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
