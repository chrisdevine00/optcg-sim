import type { CardScript } from '../../src/dsl.ts';

/** P-092 Koby. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_092: CardScript = {
  cardId: 'P-092',
  textHash: '033cd553ba8116',
  verified: {
    source: 'cards/overrides/P-092.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'opp-turn-power',
      label: "[Opponent's Turn] This Character gets -3000 power",
      kind: 'permanent',
      conditions: [{ opponentsTurn: true }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: -3000 } }],
    },
    {
      id: 'when-attacking',
      label:
        "If your Leader has the {Navy} type, your Leader's base power becomes 7000 until the end of your opponent's next turn",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { leader: { type: 'Navy' } },
          then: [
            {
              do: {
                setBasePower: {
                  target: { from: 'leader', owner: 'you' },
                  value: 7000,
                  duration: 'untilEndOfOpponentsNextTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: no colon before the "If", so an effect `if` read when it resolves; the Leader is set to 7000 also down from a higher power (EB04-004\'s reading); a Leader with several types counts when one is {Navy}',
  ],
};
