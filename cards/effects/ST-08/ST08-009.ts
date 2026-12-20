import type { CardScript } from '../../src/dsl.ts';

/** ST08-009 Makino. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_009: CardScript = {
  cardId: 'ST08-009',
  textHash: '1126cf1408b626',
  verified: {
    source:
      'cards/overrides/ST08-009.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'If there is a Character with a cost of 0, draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
          then: [{ do: { draw: 1 } }],
        },
      ],
    },
  ],
  rulings: [
    'reading (as EB01-045): a Character of either player with a current cost of 0, checked when the effect resolves',
  ],
};
