import type { CardScript } from '../../src/dsl.ts';

/** OP06-110 Nekomamushi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_110: CardScript = {
  cardId: 'OP06-110',
  textHash: '0a1c3b658169cc',
  verified: {
    source: 'cards/overrides/OP06-110.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack-active',
      label: "[DON!! x2] This Character can also attack your opponent's active Characters",
      kind: 'permanent',
      conditions: [{ donGiven: 2 }],
      apply: [{ canAttackActive: { target: { from: 'self', owner: 'you' } } }],
    },
    {
      id: 'trigger',
      label: 'If your opponent has 3 or less Life cards, play this card',
      kind: 'trigger',
      effect: [
        {
          if: { cmp: [{ life: 'opponent' }, '<=', 3] },
          then: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
        },
      ],
    },
  ],
};
