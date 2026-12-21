import type { CardScript } from '../../src/dsl.ts';

/** P-100 Marshall.D.Teach. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_100: CardScript = {
  cardId: 'P-100',
  textHash: '0395893f1c4506',
  verified: { source: 'cards/overrides/P-100.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[When Attacking] Negate the effects of your opponent's Leader and all of their Characters during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            negate: {
              target: { from: ['leader', 'characters'], owner: 'opponent' },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R7): the Leader and the Characters on the field when it resolves (OP06-074 timed `negate`); a Character played later this turn keeps its effects',
  ],
};
