import type { CardScript } from '../../src/dsl.ts';

/** ST38-011 Mr.3(Galdino). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_011: CardScript = {
  cardId: 'ST38-011',
  textHash: '1357c9e2d609d2',
  verified: {
    source: 'cards/overrides/ST38-011.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'on-ko',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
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
