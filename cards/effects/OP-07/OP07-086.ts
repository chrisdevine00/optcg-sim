import type { CardScript } from '../../src/dsl.ts';

/** OP07-086 Spandam. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_086: CardScript = {
  cardId: 'OP07-086',
  textHash: '18af200756d74d',
  verified: {
    source: 'cards/overrides/OP07-086.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "Trash 2 cards from the top of your deck and give up to 1 of your opponent's Characters -2 cost during this turn",
      effect: [
        {
          do: {
            mill: {
              player: 'you',
              n: 2,
            },
          },
        },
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
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the -2 cost does not depend on the cards trashed (no "then" and no condition); with 1 card in the deck only 1 is trashed',
  ],
};
