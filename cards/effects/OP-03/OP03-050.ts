import type { CardScript } from '../../src/dsl.ts';

/** OP03-050 Boodle. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_050: CardScript = {
  cardId: 'OP03-050',
  textHash: '0e73fa75cc45c3',
  verified: {
    source:
      'cards/overrides/OP03-050.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: 'You may trash 1 card from the top of your deck',
      kind: 'auto',
      optional: true,
      when: ['onKO'],
      effect: [{ do: { mill: { player: 'you', n: 1 } } }],
    },
  ],
};
