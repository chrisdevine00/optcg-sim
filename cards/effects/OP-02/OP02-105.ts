import type { CardScript } from '../../src/dsl.ts';

/** OP02-105 Tashigi. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_105: CardScript = {
  cardId: 'OP02-105',
  textHash: '1251494a2522e0',
  verified: {
    source:
      'cards/overrides/OP02-105.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] Give up to 1 of your opponent's Characters -3 cost during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -3,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
