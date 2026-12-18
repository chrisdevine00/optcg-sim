import type { CardScript } from '../../src/dsl.ts';

/** OP08-088 Duval. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_088: CardScript = {
  cardId: 'OP08-088',
  textHash: '17ad70727fcb3e',
  verified: {
    source: 'cards/overrides/OP08-088.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Up to 1 of your Characters gains +1 cost until the end of your opponent's next turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 1,
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
  ],
};
