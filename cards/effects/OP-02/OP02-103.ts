import type { CardScript } from '../../src/dsl.ts';

/** OP02-103 Sengoku. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_103: CardScript = {
  cardId: 'OP02-103',
  textHash: '0ae89fa0b92267',
  verified: {
    source:
      'cards/overrides/OP02-103.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] Give up to 1 of your opponent's Characters -2 cost during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
