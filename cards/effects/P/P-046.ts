import type { CardScript } from '../../src/dsl.ts';

/** P-046 Yamato. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_046: CardScript = {
  cardId: 'P-046',
  textHash: '1b897265a37513',
  verified: {
    source: 'cards/overrides/P-046.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may place all cards in your hand at the bottom of your deck in any order. If you do, draw cards equal to the number you placed',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          may: [
            {
              do: {
                move: {
                  what: { from: 'hand', owner: 'you', bind: 'placed' },
                  to: { zone: 'deck', position: 'bottom' },
                },
              },
            },
          ],
          label: 'place',
        },
        { ifDid: 'place', then: [{ do: { draw: { refCount: 'placed' } } }] },
      ],
    },
  ],
  rulings: [
    'reading: all or nothing (no partial choice); the owner orders the cards, hidden from the opponent; the draw equals the number actually placed (0 for an empty hand)',
  ],
};
