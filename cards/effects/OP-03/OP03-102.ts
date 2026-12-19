import type { CardScript } from '../../src/dsl.ts';

/** OP03-102 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_102: CardScript = {
  cardId: 'OP03-102',
  textHash: '1f20b0278fa60a',
  verified: {
    source:
      'cards/overrides/OP03-102.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[DON!! x2] You may add 1 card from the top or bottom of your Life cards to your hand: add up to 1 card from the top of your deck to the top of your Life cards',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 2,
        },
      ],
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
          },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'deckTop',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'top',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: adding a Life card to the hand is not damage (no [Trigger]); the cost needs at least 1 Life card; "up to 1" may add nothing',
  ],
};
