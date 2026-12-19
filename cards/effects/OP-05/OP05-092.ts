import type { CardScript } from '../../src/dsl.ts';

/** OP05-092 Saint Rosward. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_092: CardScript = {
  cardId: 'OP05-092',
  textHash: '0c356922e5b817',
  verified: {
    source: 'cards/overrides/OP05-092.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'cost-down',
      label:
        "[Your Turn] If the only Characters are {Celestial Dragons}, give all opponent's Characters -6 cost",
      kind: 'permanent',
      conditions: [
        {
          yourTurn: true,
        },
        {
          all: [
            {
              exists: {
                from: 'characters',
                owner: 'you',
              },
            },
            {
              none: {
                from: 'characters',
                owner: 'you',
                filter: {
                  not: {
                    type: 'Celestial Dragons',
                  },
                },
              },
            },
          ],
        },
      ],
      apply: [
        {
          cost: {
            target: {
              from: 'characters',
              owner: 'opponent',
            },
            amount: -6,
          },
        },
      ],
    },
  ],
};
