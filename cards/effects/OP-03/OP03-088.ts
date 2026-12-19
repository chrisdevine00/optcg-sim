import type { CardScript } from '../../src/dsl.ts';

/** OP03-088 Fukurou. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_088: CardScript = {
  cardId: 'OP03-088',
  textHash: '07ce3df952fd8b',
  verified: {
    source: 'cards/overrides/OP03-088.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'ko-guard',
      label: "This Character cannot be K.O.'d by effects",
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: {
              from: 'self',
              owner: 'you',
            },
            what: {
              cannotBeKOd: {
                cause: 'effect',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: any effect of either player, a K.O. cost included (RL-16), cannot K.O. it; battle K.O.s still can',
  ],
};
