import type { CardScript } from '../../src/dsl.ts';

/** OP08-102 Charlotte Opera. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_102: CardScript = {
  cardId: 'OP08-102',
  textHash: '1c328ac4f53445',
  verified: {
    source: 'cards/overrides/OP08-102.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost equal to or less than your number of Life cards",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: {
                    life: 'you',
                  },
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
};
