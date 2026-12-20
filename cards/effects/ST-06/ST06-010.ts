import type { CardScript } from '../../src/dsl.ts';

/** ST06-010 Helmeppo. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_010: CardScript = {
  cardId: 'ST06-010',
  textHash: '11515b26367937',
  verified: {
    source:
      'cards/overrides/ST06-010.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] Give up to 1 of your opponent's Characters -3 cost during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -3,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
