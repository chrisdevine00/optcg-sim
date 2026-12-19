import type { CardScript } from '../../src/dsl.ts';

/** OP01-068 Gecko Moria. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_068: CardScript = {
  cardId: 'OP01-068',
  textHash: '008ec3a2cfaefe',
  verified: {
    source: 'cards/overrides/OP01-068.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'double-attack',
      label:
        '[Your Turn] This Character gains [Double Attack] if you have 5 or more cards in your hand',
      kind: 'permanent',
      conditions: [{ yourTurn: true }, { cmp: [{ hand: 'you' }, '>=', 5] }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Double Attack' } }],
    },
  ],
  rulings: [
    'reading: read continuously on your turn (the hand count is read when damage is dealt)',
  ],
};
