import type { CardScript } from '../../src/dsl.ts';

/** OP04-044 Kaido. */
export const OP04_044: CardScript = {
  cardId: 'OP04-044',
  textHash: '04af2c4e46b68a',
  verified: {
    source: 'cards/overrides/OP04-044.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Return up to 1 Character with a cost of 8 or less and up to 1 with a cost of 3 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            select: {
              from: 'characters',
              owner: 'any',
              filter: { cost: { lte: 8 } },
              pick: { upTo: 1 },
              bind: 'A',
            },
          },
        },
        {
          do: {
            select: {
              from: 'characters',
              owner: 'any',
              filter: { all: [{ cost: { lte: 3 } }, { not: { ref: 'A' } }] },
              pick: { upTo: 1 },
              bind: 'B',
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { any: [{ ref: 'A' }, { ref: 'B' }] },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
};
