import type { CardScript } from '../../src/dsl.ts';

/** OP07-005 Carina. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_005: CardScript = {
  cardId: 'OP07-005',
  textHash: '1b4c96b39dcbc7',
  verified: {
    source: 'cards/overrides/OP07-005.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: "Give up to 1 of your opponent's Characters -2000 power during this turn",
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
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
