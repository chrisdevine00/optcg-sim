import type { CardScript } from '../../src/dsl.ts';

/** OP02-001 Edward.Newgate. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_001: CardScript = {
  cardId: 'OP02-001',
  textHash: '097a8f69c8f2c1',
  verified: {
    source: 'cards/overrides/OP02-001.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: [],
  abilities: [
    {
      id: 'end-of-turn',
      label: 'Add 1 card from the top of your Life cards to your hand',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          do: {
            move: {
              what: { from: 'lifeTop', owner: 'you', pick: { exactly: 1 } },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q1: with no Life cards nothing happens and you do not lose; the card is mandatory (no "may")',
    'reading (R1): the Life-to-hand is an effect of yours, so OP02-004\'s "cannot add Life cards to your hand using your own effects" stops it for that turn',
  ],
};
