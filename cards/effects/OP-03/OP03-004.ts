import type { CardScript } from '../../src/dsl.ts';

/** OP03-004 Curiel. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_004: CardScript = {
  cardId: 'OP03-004',
  textHash: '115a48e52ab590',
  verified: {
    source:
      'cards/overrides/OP03-004.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'no-leader',
      label: 'This Character cannot attack a Leader on the turn in which it is played',
      kind: 'permanent',
      conditions: [{ self: { playedThisTurn: true } }],
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotAttackTarget: { category: ['Leader'] } },
          },
        },
      ],
    },
    {
      id: 'rush',
      label: '[DON!! x1] This Character gains [Rush]',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
    },
  ],
  rulings: [
    'reading (R6): with a DON!! given on its play turn it may attack Characters only; the restriction holds while it stays on the field that turn; [Rush] is gained, not printed (keywords stay empty)',
  ],
};
