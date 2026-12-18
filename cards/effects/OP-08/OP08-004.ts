import type { CardScript } from '../../src/dsl.ts';

/** OP08-004 Kuromarimo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_004: CardScript = {
  cardId: 'OP08-004',
  textHash: '076b2fa7551e39',
  verified: {
    source: 'cards/overrides/OP08-004.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'If you have [Chess], K.O. up to 1 opposing Character with 3000 power or less',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'you',
              filter: { name: 'Chess' },
              pick: { upTo: 1 },
            },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { power: { lte: 3000 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
