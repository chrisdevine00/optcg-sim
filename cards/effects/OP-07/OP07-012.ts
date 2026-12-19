import type { CardScript } from '../../src/dsl.ts';

/** OP07-012 Porchemy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_012: CardScript = {
  cardId: 'OP07-012',
  textHash: '0280c7614ed13e',
  verified: {
    source: 'cards/overrides/OP07-012.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Give up to 1 of your opponent's Characters -1000 power during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
