import type { CardScript } from '../../src/dsl.ts';

/** OP02-114 Borsalino. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_114: CardScript = {
  cardId: 'OP02-114',
  textHash: '0fd6c30f7b0818',
  verified: {
    source:
      'cards/overrides/OP02-114.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'opp-turn',
      label: "[Opponent's Turn] This Character gains +1000 power and cannot be K.O.'d by effects",
      kind: 'permanent',
      conditions: [{ opponentsTurn: true }],
      apply: [
        { power: { target: { from: 'self', owner: 'you' }, amount: 1000 } },
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'effect' } },
          },
        },
      ],
    },
  ],
  rulings: ["R15: [Opponent's Turn] covers both clauses, the K.O. protection too"],
};
