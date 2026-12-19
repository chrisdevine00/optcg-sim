import type { CardScript } from '../../src/dsl.ts';

/** OP04-006. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_006: CardScript = {
  cardId: 'OP04-006',
  textHash: '0b57049307fbbe',
  verified: {
    source: 'cards/overrides/OP04-006.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'You may give your 1 active Leader -5000 power: this Character gains +2000 power until the start of your next turn',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          power: {
            target: {
              from: 'leader',
              owner: 'you',
              filter: { state: 'active' },
              pick: { exactly: 1 },
            },
            amount: -5000,
            duration: 'thisTurn',
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: { from: 'self', owner: 'you' },
              amount: 2000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP04 Q5: payable with a Leader at 0 power'],
};
