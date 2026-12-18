import type { CardScript } from '../../src/dsl.ts';

/** OP08-083 Sheepshead. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_083: CardScript = {
  cardId: 'OP08-083',
  textHash: '05397305585d0d',
  verified: {
    source: 'cards/overrides/OP08-083.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'cost-down',
      label: "[DON!! x1] [Your Turn] Give all of your opponent's Characters −1 cost",
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
        {
          yourTurn: true,
        },
      ],
      apply: [
        {
          cost: {
            target: {
              from: 'characters',
              owner: 'opponent',
            },
            amount: -1,
          },
        },
      ],
    },
  ],
};
