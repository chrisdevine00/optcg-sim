import type { CardScript } from '../../src/dsl.ts';

/** OP02-050 Inazuma. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_050: CardScript = {
  cardId: 'OP02-050',
  textHash: '15d0a6e668a6b2',
  verified: {
    source:
      'cards/overrides/OP02-050.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'power',
      kind: 'permanent',
      label: 'With 1 or less cards in your hand, this Character gains +2000 power',
      conditions: [{ cmp: [{ hand: 'you' }, '<=', 1] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 2000 } }],
    },
  ],
};
