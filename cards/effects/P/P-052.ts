import type { CardScript } from '../../src/dsl.ts';

/** P-052 Dracule Mihawk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_052: CardScript = {
  cardId: 'P-052',
  textHash: '1dffe7b1acfab6',
  verified: {
    source: 'cards/overrides/P-052.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      label: '[DON!! x1] This Character cannot be K.O.\'d in battle by "Slash" attribute cards',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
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
    'reading: reads the printed (and granted) attribute of the card it battles, Leader or Character, when the K.O. would happen; [DON!! x1] needs 1 or more DON!! given at that time; effects and other attributes can still K.O. it',
  ],
};
