import type { CardScript } from '../../src/dsl.ts';

/** OP03-032 Buggy. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_032: CardScript = {
  cardId: 'OP03-032',
  textHash: '1b63d4e9b9cb5a',
  verified: {
    source: 'cards/overrides/OP03-032.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'guard',
      label: 'This Character cannot be K.O.\'d in battle by "Slash" attribute cards',
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'battle', by: { attribute: 'Slash' } } },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP03-008): "in battle by Slash attribute cards" reads the attacker\'s printed attribute, Leader or Character; effects and other attributes can still K.O. it',
  ],
};
