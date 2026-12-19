import type { CardScript } from '../../src/dsl.ts';

/** OP05-097 Mary Geoise. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_097: CardScript = {
  cardId: 'OP05-097',
  textHash: '0f60cc013bda16',
  verified: {
    source: 'cards/overrides/OP05-097.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'discount',
      label:
        '[Your Turn] Playing {Celestial Dragons} Characters cost 2 or more from your hand costs 1 less',
      kind: 'permanent',
      conditions: [
        {
          yourTurn: true,
        },
      ],
      apply: [
        {
          playCost: {
            target: {
              from: 'hand',
              owner: 'you',
              filter: {
                all: [
                  {
                    category: ['Character'],
                  },
                  {
                    type: 'Celestial Dragons',
                  },
                  {
                    cost: {
                      gte: 2,
                    },
                  },
                ],
              },
            },
            amount: -1,
          },
        },
      ],
    },
  ],
};
