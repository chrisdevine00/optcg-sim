import type { CardScript } from '../../src/dsl.ts';

/** OP06-009. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_009: CardScript = {
  cardId: 'OP06-009',
  textHash: '0a3818951af486',
  verified: {
    source: 'cards/overrides/OP06-009.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'attack-block',
      label: "Base power becomes your opponent's Leader's power until the start of your next turn",
      kind: 'auto',
      when: ['whenAttacking', 'onBlock'],
      effect: [
        {
          do: {
            setBasePower: {
              target: {
                from: 'self',
                owner: 'you',
              },
              value: {
                statOf: {
                  from: 'leader',
                  owner: 'opponent',
                },
                stat: 'power',
              },
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
      oncePerTurn: true,
    },
  ],
  rulings: [
    "QA-OP06 Q3, Q4, Q5: the Leader's current power at resolution becomes the base; Shuraiya's own DON!! and Counters add on top",
  ],
};
