import type { CardScript } from '../../src/dsl.ts';

/** P-104 Shanks. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_104: CardScript = {
  cardId: 'P-104',
  textHash: '0d38527ce80ce1',
  verified: {
    source: 'cards/overrides/P-104.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'protect',
      label:
        "If either you or your opponent has 10 DON!! cards on the field, this Character cannot be removed from the field by your opponent's effects",
      kind: 'permanent',
      conditions: [
        {
          any: [
            { cmp: [{ donOnField: 'you' }, '>=', 10] },
            { cmp: [{ donOnField: 'opponent' }, '>=', 10] },
          ],
        },
      ],
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: 'cannotBeRemovedByOpponentEffects',
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-PROMO P-104: read continuously, so an opponent's DON!! -1 that takes the count from 10 to 9 lets the same effect K.O. it (the check is made when the removal happens)",
  ],
};
