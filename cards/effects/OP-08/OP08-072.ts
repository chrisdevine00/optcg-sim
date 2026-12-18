import type { CardScript } from '../../src/dsl.ts';

/** OP08-072 Biscuit Warrior. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_072: CardScript = {
  cardId: 'OP08-072',
  textHash: '092bce2939665a',
  verified: {
    source: 'cards/overrides/OP08-072.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  rules: [
    {
      anyNumberInDeck: true,
    },
  ],
  abilities: [],
};
