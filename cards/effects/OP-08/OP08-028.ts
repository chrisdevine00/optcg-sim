import type { CardScript } from '../../src/dsl.ts';

/** OP08-028 Nekomamushi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_028: CardScript = {
  cardId: 'OP08-028',
  textHash: '0a3e4b385d4808',
  verified: {
    source: 'cards/overrides/OP08-028.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'If your opponent has 7 or more rested cards, this Character gains [Rush] this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                sum: [
                  {
                    count: {
                      from: 'field',
                      owner: 'opponent',
                      filter: {
                        state: 'rested',
                      },
                    },
                  },
                  {
                    donOnField: 'opponent',
                    state: 'rested',
                  },
                ],
              },
              '>=',
              7,
            ],
          },
          then: [
            {
              do: {
                grant: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading R3: rested cards are the opponent rested Leader, Characters, Stage and cost-area DON!!; DON!! given to cards are not counted (as OP11-023)',
  ],
};
