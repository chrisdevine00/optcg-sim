import type { CardScript } from '../../src/dsl.ts';

/** P-097 Shanks. Scripted from the verified text in cards/data (docs/research/m6b-wave-prest.md). */
export const P_097: CardScript = {
  cardId: 'P-097',
  textHash: '06b4d7f323ff49',
  verified: {
    source: 'cards/overrides/P-097.json (official promotion list, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'no-blocker',
      label: '[On Play]/[When Attacking] Your opponent cannot activate [Blocker] during this turn',
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      effect: [
        {
          do: {
            restrict: { target: 'opponent', what: 'cannotActivateBlocker', duration: 'thisTurn' },
          },
        },
      ],
    },
  ],
};
