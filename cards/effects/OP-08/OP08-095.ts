import type { CardScript } from '../../src/dsl.ts';

/** OP08-095 Iron Body Fang Flash. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_095: CardScript = {
  cardId: 'OP08-095',
  textHash: '0ab4526992dc8e',
  verified: {
    source: 'cards/overrides/OP08-095.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If you have 10 or more cards in your trash, up to 1 of your Characters gains +2000 power until the end of your opponent's next turn",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            cmp: [
              {
                trash: 'you',
              },
              '>=',
              10,
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: 'characters',
                    owner: 'you',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: 2000,
                  duration: 'untilEndOfOpponentsNextTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Up to 1 of your Leader or Character cards gains +2000 power during this turn',
      kind: 'trigger',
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
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
