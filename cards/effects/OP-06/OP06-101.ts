import type { CardScript } from '../../src/dsl.ts';

/** OP06-101 O-Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_101: CardScript = {
  cardId: 'OP06-101',
  textHash: '1d7972b3681ea5',
  verified: {
    source: 'cards/overrides/OP06-101.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Up to 1 of your Leader or Character cards gains [Banish] during this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            grant: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              keyword: 'Banish',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 5,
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
