import type { CardScript } from '../../src/dsl.ts';

/** P-054 Monkey.D.Garp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_054: CardScript = {
  cardId: 'P-054',
  textHash: '1c2cf102256db8',
  verified: {
    source: 'cards/overrides/P-054.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      label: '[DON!! x1] This Character cannot be K.O.\'d in battle by "Strike" attribute cards',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'battle', by: { attribute: 'Strike' } } },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: reads the printed (and granted) attribute of the card it battles, Leader or Character, when the K.O. would happen; [DON!! x1] needs 1 or more DON!! given at that time; effects and other attributes can still K.O. it',
  ],
};
