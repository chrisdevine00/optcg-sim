import type { CardScript } from '../../src/dsl.ts';

/** OP06-096 ...Nothing...at All!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_096: CardScript = {
  cardId: 'OP06-096',
  textHash: '0fb82c3e5899d3',
  verified: {
    source: 'cards/overrides/OP06-096.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "Add 1 Life card to your hand: your Characters with cost 7 or less cannot be K.O.'d in battle during this turn",
      kind: 'activate',
      when: 'counter',
      cost: [
        {
          lifeToHand: {
            from: 'top',
            n: 1,
          },
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  cost: {
                    lte: 7,
                  },
                },
              },
              what: {
                cannotBeKOd: {
                  cause: 'battle',
                },
              },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Counter] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'counter',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
};
