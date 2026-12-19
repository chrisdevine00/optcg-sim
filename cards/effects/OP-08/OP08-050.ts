import type { CardScript } from '../../src/dsl.ts';

/** OP08-050 Namule. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_050: CardScript = {
  cardId: 'OP08-050',
  textHash: '1ad36b76d923cc',
  verified: {
    source: 'cards/overrides/OP08-050.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        'Draw 2 cards and place 2 cards from your hand on top or bottom of your deck in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        { do: { draw: 2 } },
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', pick: { exactly: 2 } },
              to: { zone: 'deck', position: 'topOrBottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'DECISIONS 2026-12-18 (review m6b-OP-08 R3): topOrBottom is one choice of end for all the cards placed, then the player orders them',
  ],
};
