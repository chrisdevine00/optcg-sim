import type { CardScript } from '../../src/dsl.ts';

/** OP06-062 Vinsmoke Judge. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_062: CardScript = {
  cardId: 'OP06-062',
  textHash: '0c74a56c51f289',
  verified: {
    source:
      'cards/overrides/OP06-062.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! −1, trash 2 cards from your hand: play up to 4 {GERMA 66} Characters with different names and 4000 power or less from your trash',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 1,
        },
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 2,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      type: 'GERMA 66',
                    },
                    {
                      power: {
                        lte: 4000,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 4,
                  distinctNames: true,
                },
              },
            },
          },
        },
      ],
    },
    {
      id: 'rest-don',
      label: "[Once Per Turn] DON!! −1: rest up to 1 of your opponent's DON!! cards",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            rest: {
              from: 'donCostArea',
              owner: 'opponent',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: both costs (DON!! −1 and the 2-card hand trash) are paid together before the play; the 4 cards are one pick with all names different (as OP13-082); 4000 power is the printed power in the trash',
    'reading: "rest up to 1 of your opponent\'s DON!! cards" picks among their cost-area DON!! (a rested one may be picked, as EB03-061)',
  ],
};
