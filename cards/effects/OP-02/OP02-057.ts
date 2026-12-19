import type { CardScript } from '../../src/dsl.ts';

/** OP02-057 Bartholomew Kuma. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_057: CardScript = {
  cardId: 'OP02-057',
  textHash: '0b32be9146168f',
  verified: {
    source:
      'cards/overrides/OP02-057.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Look at 2; reveal up to 1 {The Seven Warlords of the Sea} card and add it to your hand; place the rest at the top or bottom in any order',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 2,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { type: 'The Seven Warlords of the Sea' },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'topOrBottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
};
