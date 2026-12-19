import type { CardScript } from '../../src/dsl.ts';

/** OP04-028 Diamante. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_028: CardScript = {
  cardId: 'OP04-028',
  textHash: '0286d9908484cc',
  verified: {
    source:
      'cards/overrides/OP04-028.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'end-of-turn',
      label:
        '[DON!! x1] [End of Your Turn] If you have 2 or more active DON!! cards, set this Character as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
                state: 'active',
              },
              '>=',
              2,
            ],
          },
          then: [
            {
              do: {
                setActive: {
                  from: 'self',
                  owner: 'you',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "QA-OP04 Q19: DON!! cards set active by another of your [End of Your Turn] effects count; the order is the controller's",
    'reading: "If you have 2 or more active DON!! cards" has no colon, so it is an effect `if` read when the ability resolves',
  ],
};
