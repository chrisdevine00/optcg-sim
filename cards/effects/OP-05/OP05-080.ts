import type { CardScript } from '../../src/dsl.ts';

/** OP05-080 Elizabello II. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_080: CardScript = {
  cardId: 'OP05-080',
  textHash: '169a47a6534b6a',
  verified: {
    source:
      'cards/overrides/OP05-080.json (official card list, read 2026-12-18; [Double Attack] restored)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'You may return 20 cards from your trash to your deck and shuffle it: this Character gains [Double Attack] and +10000 power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      cost: [
        {
          move: { from: 'trash', owner: 'you', pick: { exactly: 20 } },
          to: { zone: 'deck', position: 'shuffle' },
        },
      ],
      effect: [
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Double Attack',
              duration: 'battle',
            },
          },
        },
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 10000, duration: 'battle' },
          },
        },
      ],
    },
  ],
  rulings: [
    'OP-05 wave G5: the 20 cards are chosen by you, go into the deck unordered and the deck is shuffled (OP-06 wave G2 shuffle-in); with 19 or fewer cards in your trash the cost cannot be paid',
  ],
};
