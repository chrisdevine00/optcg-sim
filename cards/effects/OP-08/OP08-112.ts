import type { CardScript } from '../../src/dsl.ts';

/** OP08-112 S-Snake. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_112: CardScript = {
  cardId: 'OP08-112',
  textHash: '09143571141301',
  verified: {
    source: 'cards/overrides/OP08-112.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Up to 1 of your opponent's Characters with a cost of 6 or less other than [Monkey.D.Luffy] cannot attack until the end of your opponent's next turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  all: [
                    {
                      cost: {
                        lte: 6,
                      },
                    },
                    {
                      not: {
                        name: 'Monkey.D.Luffy',
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              what: 'cannotAttack',
              duration: 'untilEndOfOpponentsNextTurn',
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
};
