import type { CardScript } from '../../src/dsl.ts';

/** OP04-027 Daddy Masterson. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_027: CardScript = {
  cardId: 'OP04-027',
  textHash: '0ab698a4eecbe1',
  verified: {
    source:
      'cards/overrides/OP04-027.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label: '[DON!! x1] [End of Your Turn] Set this Character as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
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
};
