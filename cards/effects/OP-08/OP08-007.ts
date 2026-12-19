import type { CardScript } from '../../src/dsl.ts';

/** OP08-007 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_007: CardScript = {
  cardId: 'OP08-007',
  textHash: '1d957cd729703d',
  verified: {
    source: 'cards/overrides/OP08-007.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play-attack',
      label:
        'Look at 5 cards; play up to 1 {Animal} Character with 4000 power or less rested; rest to the bottom',
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      conditions: [{ yourTurn: true }],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [
                      { category: ['Character'] },
                      { type: 'Animal' },
                      { power: { lte: 4000 } },
                    ],
                  },
                  to: 'play',
                  rested: true,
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
    'reading: [Your Turn] is a condition on both timings; power 4000 is the printed power of a card in the deck',
  ],
};
