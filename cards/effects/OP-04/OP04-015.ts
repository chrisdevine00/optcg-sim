import type { CardScript } from '../../src/dsl.ts';

/** OP04-015. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_015: CardScript = {
  cardId: 'OP04-015',
  textHash: '075a55eabd01e8',
  verified: {
    source: 'cards/overrides/OP04-015.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] Give up to 1 of your opponent's Characters -2000 power during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
