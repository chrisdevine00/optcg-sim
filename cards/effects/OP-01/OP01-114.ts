import type { CardScript } from '../../src/dsl.ts';

/** OP01-114 X.Drake. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_114: CardScript = {
  cardId: 'OP01-114',
  textHash: '06a35fba6d5825',
  verified: {
    source:
      'cards/overrides/OP01-114.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'DON!! -1: your opponent trashes 1 card from their hand',
      kind: 'auto',
      when: ['onPlay'],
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
    "QA-OP01 Q92: playable with the opponent's hand empty; the cost may be paid but nothing happens",
    'QA-OP01 Q93: the opponent (the owner of the hand) chooses which card to trash',
  ],
};
