import type { CardScript } from '../../src/dsl.ts';

/** OP06-042 Vinsmoke Reiju. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_042: CardScript = {
  cardId: 'OP06-042',
  textHash: '11154ffdf75da0',
  verified: {
    source: 'cards/overrides/OP06-042.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'draw',
      label: 'When a DON!! card on your field is returned to your DON!! deck, draw 1',
      kind: 'auto',
      when: [{ event: 'donReturned', owner: 'you' }],
      conditions: [{ yourTurn: true }],
      oncePerTurn: true,
      effect: [{ do: { draw: 1 } }],
    },
  ],
  rulings: [
    "QA-OP06 Q18, Q60: any cause counts (an opponent's effect too); no hand limit, so the draw may take the hand to 8 or more; own turn only, once per turn",
  ],
};
