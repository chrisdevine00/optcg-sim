import type { CardScript } from '../../src/dsl.ts';

/** OP02-023 You May Be a Fool...but I Still Love You. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_023: CardScript = {
  cardId: 'OP02-023',
  textHash: '1783e8f98f736e',
  verified: {
    source: 'cards/overrides/OP02-023.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label:
        'If you have 3 or less Life cards, you cannot add Life cards to your hand using your own effects during this turn',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              3,
            ],
          },
          then: [
            {
              do: {
                restrict: {
                  target: 'you',
                  what: 'cannotAddLifeToHandByOwnEffects',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Up to 1 of your Leader gains +1000 power during this turn',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'you',
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q13: the Life count is the current Life when [Main] resolves; Q14: a cost that adds a Life card to your hand cannot be paid; Q15: with 4 or more Life nothing happens (the bar is not set)',
    'reading (R1): the bar stops your own Life-to-hand effects and costs only; damage still takes Life cards to the hand',
  ],
};
