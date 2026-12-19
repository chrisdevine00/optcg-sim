import type { CardScript } from '../../src/dsl.ts';

/** OP05-085 Nefeltari Cobra. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_085: CardScript = {
  cardId: 'OP05-085',
  textHash: '0dde096bcf7aa3',
  verified: {
    source: 'cards/overrides/OP05-085.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: 'Trash 1 card from the top of your deck',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { mill: { player: 'you', n: 1 } } }],
    },
  ],
};
