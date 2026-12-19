import type { CardScript } from '../../src/dsl.ts';

/** ST10-013 Eustass"Captain"Kid. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_013: CardScript = {
  cardId: 'ST10-013',
  textHash: '09029d4e861208',
  verified: {
    source: 'cards/overrides/ST10-013.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'leader-boost',
      label: 'DON!! -1: up to 1 of your Leader gains +1000 power until the start of your next turn',
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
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
                from: 'leader',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 1000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
};
