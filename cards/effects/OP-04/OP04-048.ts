import type { CardScript } from '../../src/dsl.ts';

/** OP04-048 Sasaki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_048: CardScript = {
  cardId: 'OP04-048',
  textHash: '093b4a91e89f8f',
  verified: {
    source:
      'cards/overrides/OP04-048.json (official card list, series 569104, read 2026-12-19; OP-04 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Return all cards in your hand to your deck and shuffle your deck; then draw cards equal to the number you returned',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', bind: 'returned' },
              to: { zone: 'deck', position: 'shuffle' },
            },
          },
        },
        { do: { draw: { refCount: 'returned' } } },
      ],
    },
  ],
  rulings: [
    'reading (audit R15): the deck is shuffled even with an empty hand, which draws 0; the count is of the cards returned, read after the move (OP-04 wave G4)',
  ],
};
