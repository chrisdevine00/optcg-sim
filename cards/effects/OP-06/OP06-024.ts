import type { CardScript } from '../../src/dsl.ts';

/** OP06-024. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_024: CardScript = {
  cardId: 'OP06-024',
  textHash: '03687a3f048342',
  verified: {
    source: 'cards/overrides/OP06-024.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader has the {New Fish-Man Pirates} type, play up to 1 {Fish-Man} Character with cost 4 or less from hand; then add 1 Life to hand',
      kind: 'auto',
      when: ['onPlay'],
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
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          category: ['Character'],
                        },
                        {
                          type: 'Fish-Man',
                        },
                        {
                          cost: {
                            lte: 4,
                          },
                        },
                        {
                          not: {
                            name: 'Hyouzou',
                          },
                        },
                      ],
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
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
    },
  ],
  rulings: [
    'QA-OP06 Q10: OP06-034 Hyouzou cannot be played by this effect (excluded by name)',
    'QA-OP06 Q11: the Life card is added even when nothing was played',
  ],
};
