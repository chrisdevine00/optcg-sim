import type { CardScript } from '../../src/dsl.ts';

/** OP05-015 Belo Betty. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_015: CardScript = {
  cardId: 'OP05-015',
  textHash: '008d5a861552b7',
  verified: {
    source: 'cards/overrides/OP05-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5, add up to 1 {Revolutionary Army} card other than [Belo Betty] to your hand, rest to the bottom',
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
                  filter: {
                    all: [{ type: 'Revolutionary Army' }, { not: { name: 'Belo Betty' } }],
                  },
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
  rulings: [
    'Reading (as OP09-002): the search may take nothing (CR 8-4-4-2); a second [Belo Betty] cannot be taken',
  ],
};
