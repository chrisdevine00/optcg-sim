import type { CardScript } from '../../src/dsl.ts';

/** OP06-013. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_013: CardScript = {
  cardId: 'OP06-013',
  textHash: '1a236dd599e0b3',
  verified: {
    source: 'cards/overrides/OP06-013.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Look at 3; reveal up to 1 {FILM} card to hand; rest to the bottom',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    type: 'FILM',
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [On Play] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'onPlay',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP06 Q6: the [Trigger] activates the [On Play] effect only; the card is not played',
  ],
};
