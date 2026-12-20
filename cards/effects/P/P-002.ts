import type { CardScript } from '../../src/dsl.ts';

/** P-002 I Smell Adventure!!!. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_002: CardScript = {
  cardId: 'P-002',
  textHash: '1b0fa785f171de',
  verified: {
    source:
      'cards/overrides/P-002.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label:
        'Return all cards in your hand to your deck and shuffle your deck. Then, draw cards equal to the number you returned',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'you',
                bind: 'returned',
              },
              to: {
                zone: 'deck',
                position: 'shuffle',
              },
            },
          },
        },
        {
          do: {
            draw: {
              refCount: 'returned',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Activate this card's [Main] effect",
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q2: with no other hand card none is returned and none is drawn (the activated Event is not in the hand); the deck is still shuffled (OP04-048)',
  ],
};
