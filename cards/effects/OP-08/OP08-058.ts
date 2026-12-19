import type { CardScript } from '../../src/dsl.ts';

/** OP08-058 Charlotte Pudding. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_058: CardScript = {
  cardId: 'OP08-058',
  textHash: '0d041b4f343289',
  verified: {
    source: 'cards/overrides/OP08-058.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'You may turn 2 Life cards face-up: add up to 1 DON!! and rest it',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ turnLifeFaceUp: 2 }],
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
  ],
  rulings: ['QA-OP08 Q15: the number form needs the top 2 Life cards face-down'],
};
