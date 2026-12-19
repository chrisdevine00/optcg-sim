import type { CardScript } from '../../src/dsl.ts';

/** OP06-029. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_029: CardScript = {
  cardId: 'OP06-029',
  textHash: '12467a0284a4c1',
  verified: {
    source: 'cards/overrides/OP06-029.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If your Leader has the {New Fish-Man Pirates} type, set this Character active and +1000 power; then add 1 Life to hand',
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
                  from: 'self',
                  owner: 'you',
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
      oncePerTurn: true,
    },
  ],
};
