import type { CardScript } from '../../src/dsl.ts';

/** ST07-005 Charlotte Daifuku. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST07_005: CardScript = {
  cardId: 'ST07-005',
  textHash: '057a7822246795',
  verified: {
    source:
      'cards/overrides/ST07-005.json (official card list, series 569007, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: add up to 1 card from the top of your deck to the top of your Life cards',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
        {
          do: {
            move: {
              what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
              to: { zone: 'life', position: 'top' },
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
