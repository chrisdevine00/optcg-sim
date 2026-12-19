import type { CardScript } from '../../src/dsl.ts';

/** OP04-115 Gun Modoki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_115: CardScript = {
  cardId: 'OP04-115',
  textHash: '0e71a035b4bb8c',
  verified: {
    source: 'cards/overrides/OP04-115.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label:
        'Add 1 Life card to your hand: up to 1 of your {Land of Wano} Characters gains [Double Attack] during this turn',
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
          },
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  type: 'Land of Wano',
                },
                pick: {
                  upTo: 1,
                },
              },
              keyword: 'Double Attack',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Up to 1 of your Leader or Character cards gains +1000 power during this turn',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
