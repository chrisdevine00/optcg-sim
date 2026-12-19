import type { CardScript } from '../../src/dsl.ts';

/** OP07-082 Captain John. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_082: CardScript = {
  cardId: 'OP07-082',
  textHash: '0867f63a5464e5',
  verified: {
    source: 'cards/overrides/OP07-082.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "Trash 2 cards from the top of your deck and give up to 1 of your opponent's Characters -1 cost during this turn",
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
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the -1 cost does not depend on the cards trashed (no "then" and no condition); with 1 card in the deck only 1 is trashed',
  ],
};
