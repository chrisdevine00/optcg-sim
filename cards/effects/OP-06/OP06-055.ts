import type { CardScript } from '../../src/dsl.ts';

/** OP06-055 Monkey.D.Garp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_055: CardScript = {
  cardId: 'OP06-055',
  textHash: '0df68ffcaf3e04',
  verified: {
    source: 'cards/overrides/OP06-055.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If you have 4 or less cards in your hand, your opponent cannot activate [Blocker] during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          if: { cmp: [{ hand: 'you' }, '<=', 4] },
          then: [
            {
              do: {
                restrict: {
                  target: { from: 'self', owner: 'you' },
                  what: 'cannotActivateBlockerAgainstIt',
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
