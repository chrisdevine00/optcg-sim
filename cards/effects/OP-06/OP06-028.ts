import type { CardScript } from '../../src/dsl.ts';

/** OP06-028. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_028: CardScript = {
  cardId: 'OP06-028',
  textHash: '1404a7e086ffb7',
  verified: {
    source: 'cards/overrides/OP06-028.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If your Leader has the {New Fish-Man Pirates} type, set up to 1 DON!! active and +1000 power; then add 1 Life to hand',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: {
            leader: {
              type: 'New Fish-Man Pirates',
            },
          },
          then: [
            {
              do: {
                setActive: {
                  from: 'donCostArea',
                  owner: 'you',
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
            {
              do: {
                power: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  amount: 1000,
                  duration: 'thisTurn',
                },
              },
            },
            {
              do: {
                move: {
                  what: {
                    from: 'lifeTop',
                    owner: 'you',
                    pick: {
                      exactly: 1,
                    },
                  },
                  to: {
                    zone: 'hand',
                  },
                },
              },
            },
          ],
        },
      ],
      conditions: [
        {
          donGiven: 1,
        },
      ],
    },
  ],
  rulings: ['QA-OP06 Q14: the Life card is added even when no DON!! was set active'],
};
