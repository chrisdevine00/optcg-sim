import type { CardScript } from '../../src/dsl.ts';

/** EB01-012 Cavendish. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_012: CardScript = {
  cardId: 'EB01-012',
  textHash: '1d5b66dcef45f4',
  verified: {
    source: 'cards/overrides/EB01-012.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'set-active',
      label:
        'If your Leader has {Supernovas} and you have no other [Cavendish], set up to 2 DON!! as active',
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      effect: [
        {
          if: {
            all: [
              {
                leader: {
                  type: 'Supernovas',
                },
              },
              {
                none: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    all: [
                      {
                        name: 'Cavendish',
                      },
                      {
                        isSelf: false,
                      },
                    ],
                  },
                },
              },
            ],
          },
          then: [
            {
              do: {
                setActive: {
                  from: 'donCostArea',
                  owner: 'you',
                  pick: {
                    upTo: 2,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-EB01 EB01-012: a [Cavendish] of another card number (OP01-008) counts as another [Cavendish]',
  ],
};
