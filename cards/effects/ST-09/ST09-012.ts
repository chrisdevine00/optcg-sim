import type { CardScript } from '../../src/dsl.ts';

/** ST09-012 Yamato. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_012: CardScript = {
  cardId: 'ST09-012',
  textHash: '00008836f1d3c2',
  verified: {
    source:
      'cards/overrides/ST09-012.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      kind: 'auto',
      when: ['whenAttacking'],
      label:
        '[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: this Character gains +2000 power until the start of your next turn',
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
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 2000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: payable with 1 or more Life cards; adding to the hand is not damage (no [Trigger])',
  ],
};
