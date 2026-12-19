import type { CardScript } from '../../src/dsl.ts';

/** OP06-047 Charlotte Pudding. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_047: CardScript = {
  cardId: 'OP06-047',
  textHash: '0360c42ffd8e93',
  verified: {
    source: 'cards/overrides/OP06-047.json (Limitless page, read 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Your opponent returns all cards in their hand to their deck and shuffles it; then they draw 5 cards',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'opponent' },
              to: { zone: 'deck', position: 'shuffle' },
            },
          },
        },
        { do: { draw: 5, player: 'opponent' } },
      ],
    },
  ],
  rulings: [
    'reading (audit R9): the deck is shuffled and 5 cards are drawn even when the hand was empty; the hand cards are not revealed (OP-06 wave G2)',
  ],
};
