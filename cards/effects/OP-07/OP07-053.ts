import type { CardScript } from '../../src/dsl.ts';

/** OP07-053 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_053: CardScript = {
  cardId: 'OP07-053',
  textHash: '1ad36b76d923cc',
  verified: {
    source: 'cards/overrides/OP07-053.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Draw 2 cards and place 2 cards from your hand at the top or bottom of your deck in any order',
      effect: [
        {
          do: {
            draw: 2,
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'you',
                pick: {
                  exactly: 2,
                },
              },
              to: {
                zone: 'deck',
                position: 'topOrBottom',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'DECISIONS 2026-11-16: topOrBottom is one choice for both cards, then the owner orders them (as OP11-054, DECISIONS 2026-12-18 order decision); reading (audit R8)',
  ],
};
