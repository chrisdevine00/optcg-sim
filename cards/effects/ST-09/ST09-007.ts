import type { CardScript } from '../../src/dsl.ts';

/** ST09-007 Shinobu. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_007: CardScript = {
  cardId: 'ST09-007',
  textHash: '03d275ea6170cc',
  verified: {
    source:
      'cards/overrides/ST09-007.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      kind: 'auto',
      when: ['onBlock'],
      label:
        '[On Block] You may add 1 card from the top or bottom of your Life cards to your hand: this Character gains +4000 power during this battle',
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
              amount: 4000,
              duration: 'battle',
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
