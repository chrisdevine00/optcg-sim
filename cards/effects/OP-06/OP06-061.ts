import type { CardScript } from '../../src/dsl.ts';

/** OP06-061 Vinsmoke Ichiji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_061: CardScript = {
  cardId: 'OP06-061',
  textHash: '1474e2e6e338c1',
  verified: {
    source:
      'cards/overrides/OP06-061.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you have DON!! equal or fewer than your opponent's, give up to 1 of your opponent's Characters -2000 power and this Character gains [Rush] this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '<=',
              {
                donOnField: 'opponent',
              },
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: 'characters',
                    owner: 'opponent',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: -2000,
                  duration: 'thisTurn',
                },
              },
            },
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
    'QA-OP06 Q29: the power loss and [Rush] last the turn when the DON!! count changes afterwards; the count is read once, when the effect resolves',
    'reading R14 (audit): "DON!! cards on your field" is the cost area plus given DON!! (`donOnField`); equal counts qualify',
  ],
};
