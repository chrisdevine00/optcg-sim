import type { CardScript } from '../../src/dsl.ts';

/** OP03-053 Yosaku & Johnny. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_053: CardScript = {
  cardId: 'OP03-053',
  textHash: '02244b9d271359',
  verified: {
    source:
      'cards/overrides/OP03-053.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power',
      label: '[DON!! x1] With 20 or less cards in your deck, this Character gains +2000 power',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { cmp: [{ deck: 'you' }, '<=', 20] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 2000 } }],
    },
  ],
};
