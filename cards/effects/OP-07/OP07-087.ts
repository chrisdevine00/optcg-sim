import type { CardScript } from '../../src/dsl.ts';

/** OP07-087 Baskerville. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_087: CardScript = {
  cardId: 'OP07-087',
  textHash: '1837286f0f395e',
  verified: {
    source: 'cards/overrides/OP07-087.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power-up',
      kind: 'permanent',
      label:
        'Your turn: if your opponent has a Character with a cost of 0, this Character gains +3000 power',
      conditions: [
        {
          yourTurn: true,
        },
        {
          exists: {
            from: 'characters',
            owner: 'opponent',
            filter: {
              cost: {
                eq: 0,
              },
            },
          },
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 3000,
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the cost is the current cost (a -1 cost on a cost 1 Character makes it 0); Characters only',
  ],
};
