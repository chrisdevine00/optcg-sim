import type { CardScript } from '../../src/dsl.ts';

/** OP06-031 Hatchan. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_031: CardScript = {
  cardId: 'OP06-031',
  textHash: '1793949a6bd46c',
  verified: {
    source: 'cards/overrides/OP06-031.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label:
        'Play up to 1 {Fish-Man} or {Merfolk} Character with a cost of 3 or less from your hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { any: [{ type: 'Fish-Man' }, { type: 'Merfolk' }] },
                    { cost: { lte: 3 } },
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
