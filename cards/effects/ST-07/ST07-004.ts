import type { CardScript } from '../../src/dsl.ts';

/** ST07-004 Charlotte Snack. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST07_004: CardScript = {
  cardId: 'ST07-004',
  textHash: '02353fa2550f75',
  verified: {
    source:
      'cards/overrides/ST07-004.json (official card list, series 569007, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: this Character gains [Banish] and +1000 power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Banish',
              duration: 'battle',
            },
          },
        },
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'battle' },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: payable with 1 or more Life cards; adding to the hand is not damage (no [Trigger])',
  ],
};
