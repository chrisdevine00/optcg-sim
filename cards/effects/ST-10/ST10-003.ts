import type { CardScript } from '../../src/dsl.ts';

/** ST10-003 Eustass"Captain"Kid. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_003: CardScript = {
  cardId: 'ST10-003',
  textHash: '160c28bf39a44f',
  verified: {
    source: 'cards/overrides/ST10-003.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'life-malus',
      label: 'Your turn, with 4 or more Life: this Leader gets -1000 power',
      kind: 'permanent',
      conditions: [
        {
          yourTurn: true,
        },
        {
          cmp: [
            {
              life: 'you',
            },
            '>=',
            4,
          ],
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: -1000,
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label: 'DON!! -1: this Leader gets +2000 power this turn',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'R1: a continuous effect on your turn; it ends as soon as you have 3 or fewer Life cards',
  ],
};
