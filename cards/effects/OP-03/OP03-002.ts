import type { CardScript } from '../../src/dsl.ts';

/** OP03-002 Adio. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_002: CardScript = {
  cardId: 'OP03-002',
  textHash: '06f895f9941e27',
  verified: {
    source:
      'cards/overrides/OP03-002.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] Your opponent cannot activate a [Blocker] Character that has 2000 or less power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: { all: [{ keyword: 'Blocker' }, { power: { lte: 2000 } }] },
              },
              what: 'cannotActivateBlocker',
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading (M6b-Q12, as OP01-120): the filter (a [Blocker] with 2000 or less power) is read when [When Attacking] resolves, current power',
  ],
};
