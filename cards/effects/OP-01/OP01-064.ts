import type { CardScript } from '../../src/dsl.ts';

/** OP01-064 Alvida. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_064: CardScript = {
  cardId: 'OP01-064',
  textHash: '1774e62e6bc01e',
  verified: {
    source: 'cards/overrides/OP01-064.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1][When Attacking] You may trash 1 card from your hand: return up to 1 of your opponent's Characters with a cost of 3 or less to the owner's hand",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 3 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q53: the Counter of a returned Character card can still be used in that battle (the card is in hand)',
  ],
};
