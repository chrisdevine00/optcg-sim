import type { CardScript } from '../../src/dsl.ts';

/** ST01-005 Jinbe. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_005: CardScript = {
  cardId: 'ST01-005',
  textHash: '0257e2aa98dada',
  verified: {
    source:
      'cards/overrides/ST01-005.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] [When Attacking] Up to 1 of your Leader or Character cards other than this card gains +1000 power during this turn',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { not: { isSelf: true } },
                pick: { upTo: 1 },
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST1-4 Q5: another [Jinbe] is a legal target'],
};
