import type { CardScript } from '../../src/dsl.ts';

/** OP01-062 Crocodile. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_062: CardScript = {
  cardId: 'OP01-062',
  textHash: '0a7defe23ada57',
  verified: {
    source: 'cards/overrides/OP01-062.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'draw',
      label:
        '[DON!! x1] When you activate an Event, you may draw 1 card if you have 4 or less cards in hand (once per turn)',
      kind: 'auto',
      optional: true,
      when: [{ event: 'eventActivated', by: 'you' }],
      conditions: [{ donGiven: 1 }, { cmp: [{ hand: 'you' }, '<=', 4] }],
      oncePerTurn: true,
      effect: [{ do: { draw: 1 } }],
    },
  ],
  rulings: [
    'QA-OP01 Q45, Q46, Q48: the hand is read after the Event resolved',
    'QA-OP01 Q47: a [Trigger] is not an Event activation',
    'reading (audit R4): only a draw spends the once per turn; a declined draw does not',
  ],
};
