import type { CardScript } from '../../src/dsl.ts';

/** ST06-005 Sengoku. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_005: CardScript = {
  cardId: 'ST06-005',
  textHash: '16d2c56bfb4e2b',
  verified: {
    source:
      'cards/overrides/ST06-005.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[When Attacking] Give up to 1 of your opponent's Characters -4 cost during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -4,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
