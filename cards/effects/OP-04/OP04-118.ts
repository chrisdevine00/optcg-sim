import type { CardScript } from '../../src/dsl.ts';

/** OP04-118. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_118: CardScript = {
  cardId: 'OP04-118',
  textHash: '0611cb42c18925',
  verified: {
    source: 'cards/overrides/OP04-118.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'rush',
      label:
        'All of your red Characters with a cost of 3 or more other than this Character gain [Rush]',
      kind: 'permanent',
      apply: [
        {
          grant: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: { all: [{ color: 'Red' }, { cost: { gte: 3 } }, { isSelf: false }] },
            },
            keyword: 'Rush',
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP04 Q59: the cost is the current cost, re-derived at the attack'],
};
