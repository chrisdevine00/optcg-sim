import type { CardScript } from '../../src/dsl.ts';

/** OP10-010 Chadros.Higelyges (Brownbeard). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP10_010: CardScript = {
  cardId: 'OP10-010',
  textHash: '181f3ca19f470e',
  verified: {
    source:
      'cards/overrides/OP10-010.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If you have 1 or less Characters with 6000 power or more, this Character gains +1000 power during this turn',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: {
            cmp: [
              {
                count: { from: 'characters', owner: 'you', filter: { power: { gte: 6000 } } },
              },
              '<=',
              1,
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: { from: 'self', owner: 'you' },
                  amount: 1000,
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
    'QA-OP10 Q5: the count is of current power (given DON!! and buffs included) and this Character counts itself; read when the effect resolves',
    'a colon-less If: the ability fires and the check is inside the effect',
  ],
};
