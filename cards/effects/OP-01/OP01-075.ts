import type { CardScript } from '../../src/dsl.ts';

/** OP01-075 Pacifista. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_075: CardScript = {
  cardId: 'OP01-075',
  textHash: '092bce2939665a',
  verified: {
    source: 'cards/overrides/OP01-075.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  rules: [
    {
      anyNumberInDeck: true,
    },
  ],
  abilities: [],
  rulings: [
    'QA-OP01 Q60: any number in the deck, still 50 cards in all (DECK_RULES entry in engine/src/defs.ts)',
  ],
};
