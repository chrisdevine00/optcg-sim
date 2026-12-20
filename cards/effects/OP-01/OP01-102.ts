import type { CardScript } from '../../src/dsl.ts';

/** OP01-102 Jack. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_102: CardScript = {
  cardId: 'OP01-102',
  textHash: '0a69a7f4fc7efb',
  verified: {
    source:
      'cards/overrides/OP01-102.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'DON!! -1: your opponent trashes 1 card from their hand',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'opponent',
              pick: { exactly: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q84: the DON!! -1 is optional; declined, the effect does not happen',
    'QA-OP01 Q93 (OP01-114, same wording): the opponent chooses the card to trash',
  ],
};
