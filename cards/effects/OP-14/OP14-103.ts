import type { CardScript } from '../../src/dsl.ts';

/** OP14-103 Gloriosa (Grandma Nyon). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP14_103: CardScript = {
  cardId: 'OP14-103',
  textHash: '1192cf61694912',
  verified: {
    source:
      'cards/overrides/OP14-103.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may add 1 Life card (top or bottom) to your hand: add up to 1 card from your hand to the top of your Life cards',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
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
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    'as OP06-106: adding a Life card to the hand is not damage, so no [Trigger]; the cost needs at least 1 Life card; the card from the hand may be the one just added',
  ],
};
