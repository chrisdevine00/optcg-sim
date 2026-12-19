import type { CardScript } from '../../src/dsl.ts';

/** ST05-008 Shiki. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_008: CardScript = {
  cardId: 'ST05-008',
  textHash: '094cb4661e31d7',
  verified: {
    source:
      'cards/overrides/ST05-008.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'shield',
      label:
        "If you have 8 or more DON!! cards on your field, this Character cannot be K.O.'d in battle",
      kind: 'permanent',
      conditions: [{ cmp: [{ donOnField: 'you' }, '>=', 8] }],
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
};
