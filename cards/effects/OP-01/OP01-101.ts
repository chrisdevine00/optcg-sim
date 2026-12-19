import type { CardScript } from '../../src/dsl.ts';

/** OP01-101 Sasaki. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_101: CardScript = {
  cardId: 'OP01-101',
  textHash: '1a9bf327761198',
  verified: {
    source: 'cards/overrides/OP01-101.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: '[DON!! x1] Trash 1 card from your hand: add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
  ],
  rulings: [
    'QA-OP01 Q82, Q83: the trash is a cost (nothing without a card in hand); the DON!! is added rested; [DON!! x1] needs 1 or more DON!! given',
  ],
};
