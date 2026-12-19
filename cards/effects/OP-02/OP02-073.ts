import type { CardScript } from '../../src/dsl.ts';

/** OP02-073 Little Sadi. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_073: CardScript = {
  cardId: 'OP02-073',
  textHash: '0a372ea663c71c',
  verified: {
    source:
      'cards/overrides/OP02-073.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Play up to 1 {Jailer Beast} Character from your hand',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ category: ['Character'] }, { type: 'Jailer Beast' }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
};
