import type { CardScript } from '../../src/dsl.ts';

/** OP02-051 Emporio.Ivankov. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_051: CardScript = {
  cardId: 'OP02-051',
  textHash: '1ec8d7025d029f',
  verified: {
    source:
      'cards/overrides/OP02-051.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Draw cards so that you have 3 cards in your hand, then play up to 1 blue {Impel Down} Character with a cost of 6 or less from your hand',
      effect: [
        { do: { draw: { sum: [3, { mul: [{ hand: 'you' }, -1] }] } } },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { color: 'Blue' },
                    { type: 'Impel Down' },
                    { cost: { lte: 6 } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
};
