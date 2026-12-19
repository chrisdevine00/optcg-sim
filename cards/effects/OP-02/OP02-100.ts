import type { CardScript } from '../../src/dsl.ts';

/** OP02-100 Jango. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_100: CardScript = {
  cardId: 'OP02-100',
  textHash: '101d8bebb4690d',
  verified: {
    source:
      'cards/overrides/OP02-100.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'guard',
      label: "If you have [Fullbody], this Character cannot be K.O.'d in battle",
      kind: 'permanent',
      conditions: [{ exists: { from: 'characters', owner: 'you', filter: { name: 'Fullbody' } } }],
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'battle' } },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the check is live and counts only another Character named [Fullbody] (Jango is not one); effects can still K.O. it',
  ],
};
