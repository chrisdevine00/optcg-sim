import type { CardScript } from '../../src/dsl.ts';

/** P-103 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_103: CardScript = {
  cardId: 'P-103',
  textHash: '15d2614317390d',
  verified: { source: 'cards/overrides/P-103.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] Draw 2 cards and place 2 cards from your hand at the top or bottom of your deck in any order. Then, give up to 1 rested DON!! card to your Leader',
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
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: { from: 'leader', owner: 'you', pick: { upTo: 1 } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'DECISIONS 2026-12-18 (OP08-050): topOrBottom is one choice of end for both cards, then the order',
  ],
};
