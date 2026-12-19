import type { CardScript } from '../../src/dsl.ts';

/** OP04-030 Trebol. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_030: CardScript = {
  cardId: 'OP04-030',
  textHash: '0dcb9c44c6fe46',
  verified: {
    source:
      'cards/overrides/OP04-030.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 5,
                    },
                  },
                ],
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'opp-attack',
      label: "(2): rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [
        {
          restDon: 2,
        },
      ],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
