import type { CardScript } from '../../src/dsl.ts';

/** ST38-009 Mr.1(Daz.Bonez). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_009: CardScript = {
  cardId: 'ST38-009',
  textHash: '08d48d528ef15a',
  verified: {
    source: 'cards/overrides/ST38-009.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'rush',
      label: 'If you have 10 or more cards in your trash, this Character gains [Rush]',
      kind: 'permanent',
      conditions: [
        {
          cmp: [
            {
              trash: 'you',
            },
            '>=',
            10,
          ],
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Rush',
          },
        },
      ],
    },
  ],
};
