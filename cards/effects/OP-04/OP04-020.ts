import type { CardScript } from '../../src/dsl.ts';

/** OP04-020. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_020: CardScript = {
  cardId: 'OP04-020',
  textHash: '01499a67e4988a',
  verified: {
    source: 'cards/overrides/OP04-020.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'cost-down',
      label: "[DON!! x1] [Your Turn] Give all of your opponent's Characters -1 cost",
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      apply: [{ cost: { target: { from: 'characters', owner: 'opponent' }, amount: -1 } }],
    },
    {
      id: 'end-of-turn',
      label:
        '[End of Your Turn] You may rest 1 DON!!: set up to 1 of your Characters with a cost of 5 or less as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      cost: [{ restDon: 1 }],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q13: a DON!! made active by another [End of Your Turn] effect can pay the (1)',
    'R2: [DON!! x1] and [Your Turn] cover the first sentence only',
  ],
};
