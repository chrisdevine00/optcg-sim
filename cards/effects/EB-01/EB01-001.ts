import type { CardScript } from '../../src/dsl.ts';

/** EB01-001 Kouzuki Oden. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_001: CardScript = {
  cardId: 'EB01-001',
  textHash: '12fa7f25b72835',
  verified: {
    source: 'cards/overrides/EB01-001.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'hand-counter',
      label: 'Land of Wano Character cards in your hand without a Counter have a +1000 Counter',
      kind: 'permanent',
      apply: [
        {
          counter: {
            target: {
              from: 'hand',
              owner: 'you',
              filter: {
                all: [
                  {
                    category: ['Character'],
                  },
                  {
                    type: 'Land of Wano',
                  },
                  {
                    hasCounter: false,
                  },
                ],
              },
            },
            value: 1000,
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] If you have a Land of Wano Character with cost 5 or more, this Leader gains +1000 power until the start of your next turn',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  {
                    type: 'Land of Wano',
                  },
                  {
                    cost: {
                      gte: 5,
                    },
                  },
                ],
              },
            },
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  amount: 1000,
                  duration: 'untilStartOfYourNextTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-EB01 EB01-001: the +1000 stays when the condition stops being true'],
};
