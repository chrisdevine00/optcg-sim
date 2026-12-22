import type { CardScript } from '../../src/dsl.ts';

/** OP01-120 Shanks. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_120: CardScript = {
  cardId: 'OP01-120',
  textHash: '08bfabd8fbda09',
  verified: {
    source: 'cards/overrides/OP01-120.json (card text in cards/data)',
    date: '2026-11-24',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'when-attacking',
      label:
        'Your opponent cannot activate a [Blocker] Character that has 2000 or less power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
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
