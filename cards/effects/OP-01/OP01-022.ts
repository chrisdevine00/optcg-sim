import type { CardScript } from '../../src/dsl.ts';

/** OP01-022 Brook. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_022: CardScript = {
  cardId: 'OP01-022',
  textHash: '1fbb21962f65c2',
  verified: {
    source: 'cards/overrides/OP01-022.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1][When Attacking] Give up to 2 of your opponent's Characters -2000 power during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 2 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP01 Q17: 2 different Characters (one choice of up to 2), never -4000 on one'],
};
