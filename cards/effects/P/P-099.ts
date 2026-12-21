import type { CardScript } from '../../src/dsl.ts';

/** P-099 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_099: CardScript = {
  cardId: 'P-099',
  textHash: '19aaee505c00f8',
  verified: {
    source: 'cards/overrides/P-099.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'DON!! −10: set this Character as active',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 10 }],
      effect: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
    },
  ],
  rulings: ['reading: no Once Per Turn on the text; payable only with 10 DON!! on the field'],
};
