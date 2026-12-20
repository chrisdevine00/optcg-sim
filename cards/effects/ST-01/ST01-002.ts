import type { CardScript } from '../../src/dsl.ts';

/** ST01-002 Usopp. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_002: CardScript = {
  cardId: 'ST01-002',
  textHash: '02e80d0931ffd2',
  verified: {
    source:
      'cards/overrides/ST01-002.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'Your opponent cannot activate a [Blocker] Character that has 5000 or more power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: { all: [{ keyword: 'Blocker' }, { power: { gte: 5000 } }] },
              },
              what: 'cannotActivateBlocker',
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: '[Trigger] Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    'Reading (as OP01-120, M6b-Q12): the 5000 power is read when [When Attacking] resolves; a Blocker pumped later in the battle stays free. QA-ST1-4 Q3: a block already made stays',
  ],
};
