import type { CardScript } from '../../src/dsl.ts';

/** ST10-004 Sanji. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_004: CardScript = {
  cardId: 'ST10-004',
  textHash: '021245e9d6f582',
  verified: {
    source: 'cards/overrides/ST10-004.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your opponent has a Character with 5000 power or more, this Character gains [Rush] this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  gte: 5000,
                },
              },
            },
          },
          then: [
            {
              do: {
                grant: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-ST10 Q5: [Rush] is kept when the opponent no longer has a 5000-power Character'],
};
