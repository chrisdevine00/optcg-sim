import type { CardScript } from '../../src/dsl.ts';

/** ST07-001 Charlotte Linlin. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST07_001: CardScript = {
  cardId: 'ST07-001',
  textHash: '0eec4ada7303c6',
  verified: {
    source:
      'cards/overrides/ST07-001.json (official card list, series 569007, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[DON!! x2] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: if you have 2 or less Life cards, add up to 1 card from your hand to the top of your Life cards',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '<=', 2] },
          then: [
            {
              do: {
                move: {
                  what: { from: 'hand', owner: 'you', pick: { upTo: 1 } },
                  to: { zone: 'life', position: 'top' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-ST07 Q1: with 3 Life the cost leaves 2, so the card is added; Q2: with 4 Life nothing is added (the cost is still paid); Q3: with 0 Life the cost cannot be paid',
    'the Life count is read after the cost; the card added is face-down at the top; adding to the hand is not damage (no [Trigger])',
  ],
};
