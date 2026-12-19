import type { CardScript } from '../../src/dsl.ts';

/** OP02-074 Saldeath. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_074: CardScript = {
  cardId: 'OP02-074',
  textHash: '0bc9a22fba74b2',
  verified: {
    source:
      'cards/overrides/OP02-074.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'blocker',
      kind: 'permanent',
      label: 'Your [Blugori] gains [Blocker]',
      apply: [
        {
          grant: {
            target: { from: 'characters', owner: 'you', filter: { name: 'Blugori' } },
            keyword: 'Blocker',
          },
        },
      ],
    },
  ],
};
