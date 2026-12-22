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
              target: 'opponent',
              what: { cannotActivateBlocker: { power: { lte: 2000 } } },
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "Owner (Q-BLOCK, 2026-12-21): a player-level restriction judged live when the opponent tries to block, by the blocker's current power; a block already made stands if it changes later",
  ],
};
