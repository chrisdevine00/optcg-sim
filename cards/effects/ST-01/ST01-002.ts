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
              target: 'opponent',
              what: { cannotActivateBlocker: { power: { gte: 5000 } } },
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
    "Owner (Q-BLOCK, 2026-12-21): a player-level restriction judged live when the opponent tries to block, by the blocker's current power; a block already made stands if it changes later (QA-ST1-4 Q3)",
  ],
};
