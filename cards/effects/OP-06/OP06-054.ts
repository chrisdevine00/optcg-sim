import type { CardScript } from '../../src/dsl.ts';

/** OP06-054 Borsalino. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_054: CardScript = {
  cardId: 'OP06-054',
  textHash: '0eb1bf5e98d69b',
  verified: {
    source: 'cards/overrides/OP06-054.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'With 5 or less cards in your hand, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [{ cmp: [{ hand: 'you' }, '<=', 5] }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Blocker' } }],
    },
  ],
  rulings: [
    'QA-OP06 Q24: if the hand grows to 6 or more after the block was declared, the battle goes on with this Character as the target',
  ],
};
