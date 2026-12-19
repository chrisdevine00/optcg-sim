import type { CardScript } from '../../src/dsl.ts';

/** OP05-086 Nefeltari Vivi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_086: CardScript = {
  cardId: 'OP05-086',
  textHash: '18989a5f49e24d',
  verified: {
    source: 'cards/overrides/OP05-086.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'If you have 10 or more cards in your trash, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [{ cmp: [{ trash: 'you' }, '>=', 10] }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Blocker' } }],
    },
  ],
  rulings: [
    'QA-OP05 Q31: the condition is read when [Blocker] is activated; if the trash drops below 10 it cannot block',
  ],
};
