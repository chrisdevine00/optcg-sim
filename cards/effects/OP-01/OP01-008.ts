import type { CardScript } from '../../src/dsl.ts';

/** OP01-008 Cavendish. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_008: CardScript = {
  cardId: 'OP01-008',
  textHash: '193f2ff6e47d37',
  verified: {
    source: 'cards/overrides/OP01-008.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'You may add 1 Life card to your hand: this Character gains [Rush] this turn',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ lifeToHand: { from: 'top', n: 1 } }],
      effect: [
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Rush',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['reading (audit R6): the top Life card; not payable with 0 Life'],
};
