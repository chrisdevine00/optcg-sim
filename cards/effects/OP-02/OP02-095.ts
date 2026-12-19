import type { CardScript } from '../../src/dsl.ts';

/** OP02-095 Onigumo. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_095: CardScript = {
  cardId: 'OP02-095',
  textHash: '0a2418936c6175',
  verified: {
    source:
      'cards/overrides/OP02-095.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'banish',
      kind: 'permanent',
      label: 'If there is a Character with a cost of 0, this Character gains [Banish]',
      conditions: [{ exists: { from: 'characters', owner: 'any', filter: { cost: { lte: 0 } } } }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Banish' } }],
    },
  ],
  rulings: [
    'reading (audit R6): "a Character with a cost of 0" is a Character of either player, this one included, read at every check (current cost)',
  ],
};
