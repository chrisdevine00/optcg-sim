import type { CardScript } from '../../src/dsl.ts';

/** EB01-034 Ms. Wednesday. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_034: CardScript = {
  cardId: 'EB01-034',
  textHash: '1c61df16198704',
  verified: {
    source: 'cards/overrides/EB01-034.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'opp-attack',
      label:
        "DON!! -1: if your Leader's type includes Baroque Works, add up to 1 DON!! from your DON!! deck and set it as active",
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'Baroque Works',
            },
          },
          then: [
            {
              do: {
                addDon: [
                  {
                    n: 1,
                    state: 'active',
                    upTo: true,
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  ],
};
