import type { CardScript } from '../../src/dsl.ts';

/** ST13-012 Makino. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_012: CardScript = {
  cardId: 'ST13-012',
  textHash: '0782cc7f71fec4',
  verified: {
    source: 'cards/overrides/ST13-012.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may add 1 card from the top or bottom of your Life cards to your hand: look at all of your Life cards and place them back in your Life area in any order',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [{ do: { lookAtLife: { owner: 'you', n: 'all', place: 'anyOrder' } } }],
    },
  ],
  rulings: [
    'QA-ST13 Q11: the face-up Life cards go back face-up and the face-down ones face-down (lookAtLife keeps each face state)',
    'QA-ST13 Q4 (ST13-003 Monkey.D.Luffy as Leader, a face-up card going to the deck bottom instead of the hand so the cost is not paid): waits for the engine wave (ST-10-14-G1); the cost already stops the effect when the card does not reach the hand',
    'reading (as OP10-103): the cost is the choice; the end of Life to take from is chosen when both ends hold a card; with 0 Life the cost cannot be paid and nothing happens; the look is after the cost, so it covers the Life left',
  ],
};
