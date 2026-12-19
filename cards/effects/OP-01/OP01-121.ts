import type { CardScript } from '../../src/dsl.ts';

/** OP01-121 Yamato. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_121: CardScript = {
  cardId: 'OP01-121',
  textHash: '1b1051f6cdacfe',
  verified: {
    source:
      'cards/overrides/OP01-121.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Double Attack', 'Banish'],
  rules: [{ alsoNamed: ['Kouzuki Oden'] }],
  abilities: [],
  rulings: [
    'reading (audit R18): the card is also named [Kouzuki Oden] for every name check of the rules',
  ],
};
