import type { CardScript } from '../../src/dsl.ts';

/** OP07-034 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_034: CardScript = {
  cardId: 'OP07-034',
  textHash: '0c6cf17f4777a3',
  verified: {
    source: 'cards/overrides/OP07-034.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'If you have 3 or more Characters, this Character gains +2000 power during this turn',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: {
            cmp: [
              {
                count: {
                  from: 'characters',
                  owner: 'you',
                },
              },
              '>=',
              3,
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  amount: 2000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
