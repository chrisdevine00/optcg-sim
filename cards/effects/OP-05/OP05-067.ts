import type { CardScript } from '../../src/dsl.ts';

/** OP05-067 Zoro-Juurou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_067: CardScript = {
  cardId: 'OP05-067',
  textHash: '0ece5605e2a1e5',
  verified: {
    source: 'cards/overrides/OP05-067.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'If you have 3 or less Life cards, add up to 1 DON!! card and set it as active',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '<=', 3] },
          then: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
        },
      ],
    },
  ],
};
