import type { CardScript } from '../../src/dsl.ts';

/** ST38-008 Mr.0(Crocodile). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_008: CardScript = {
  cardId: 'ST38-008',
  textHash: '125f10f4cc647a',
  verified: {
    source: 'cards/overrides/ST38-008.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play-ko',
      label:
        '[On Play]/[On K.O.] Choose one: play up to 1 "Baroque Works" Character with a cost of 5 or less from your trash, or K.O. up to 1 of your opponent\'s Characters with a cost of 5 or less',
      kind: 'auto',
      when: ['onPlay', 'onKO'],
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  play: {
                    what: {
                      from: 'trash',
                      owner: 'you',
                      filter: {
                        all: [
                          {
                            category: ['Character'],
                          },
                          {
                            typeIncludes: 'Baroque Works',
                          },
                          {
                            cost: {
                              lte: 5,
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
            ],
            [
              {
                do: {
                  ko: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 5,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                },
              },
            ],
          ],
          labels: [
            'Play up to 1 Character card with a type including "Baroque Works" and a cost of 5 or less from your trash',
            "K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
          ],
        },
      ],
    },
  ],
};
