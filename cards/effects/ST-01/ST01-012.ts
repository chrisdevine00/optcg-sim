import type { CardScript } from '../../src/dsl.ts';

/** ST01-012 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_012: CardScript = {
  cardId: 'ST01-012',
  textHash: '00a0435c4b952b',
  verified: {
    source:
      'cards/overrides/ST01-012.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x2] [When Attacking] Your opponent cannot activate [Blocker] during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          do: {
            restrict: {
              target: { from: 'characters', owner: 'opponent', filter: { keyword: 'Blocker' } },
              what: 'cannotActivateBlocker',
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST1-4 Q9: only this battle; a later attack can be blocked'],
};
