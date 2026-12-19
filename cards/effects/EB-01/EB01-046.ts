import type { CardScript } from '../../src/dsl.ts';

/** EB01-046 Brook. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_046: CardScript = {
  cardId: 'EB01-046',
  textHash: '1d91ac60982066',
  verified: {
    source: 'cards/overrides/EB01-046.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play-attack',
      label:
        "Give up to 1 of your opponent's Characters -1 cost during this turn; then K.O. up to 1 of your opponent's Characters with a cost of 0",
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      effect: [
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  eq: 0,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the K.O. reads the cost after the -1 has applied (the two steps are in sequence)',
  ],
};
