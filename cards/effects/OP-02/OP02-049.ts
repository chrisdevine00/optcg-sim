import type { CardScript } from '../../src/dsl.ts';

/** OP02-049 Emporio.Ivankov. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_049: CardScript = {
  cardId: 'OP02-049',
  textHash: '0f8f67f74da098',
  verified: {
    source: 'cards/overrides/OP02-049.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label: 'If you have 0 cards in your hand, draw 2 cards',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [{ if: { cmp: [{ hand: 'you' }, '=', 0] }, then: [{ do: { draw: 2 } }] }],
    },
  ],
  rulings: [
    'QA-OP02 Q32, Q33: the hand is read as the effect resolves (after OP02-065 emptied it); the draw is mandatory',
  ],
};
