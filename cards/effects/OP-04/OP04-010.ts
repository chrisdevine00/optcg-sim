import type { CardScript } from '../../src/dsl.ts';

/** OP04-010. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_010: CardScript = {
  cardId: 'OP04-010',
  textHash: '07bf0a211b413a',
  verified: {
    source: 'cards/overrides/OP04-010.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Play up to 1 {Animal} Character card with 3000 power or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { type: 'Animal' }, { power: { lte: 3000 } }],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the exact type {Animal}; the pick is asked on public facts only (max 0 with no candidate)',
  ],
};
