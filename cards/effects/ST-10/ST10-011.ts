import type { CardScript } from '../../src/dsl.ts';

/** ST10-011 Heat. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_011: CardScript = {
  cardId: 'ST10-011',
  textHash: '0f7b729dc3898e',
  verified: {
    source: 'cards/overrides/ST10-011.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'don-boost',
      label:
        'Your Turn, Once Per Turn, when a DON!! is returned to your DON!! deck: +2000 power until the start of your next turn',
      kind: 'auto',
      when: [
        {
          event: 'donReturned',
          owner: 'you',
        },
      ],
      conditions: [
        {
          yourTurn: true,
        },
      ],
      oncePerTurn: true,
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 2000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ["QA-ST10 Q10: a DON!! returned by an opponent's effect counts", 'R3'],
};
