import type { CardScript } from '../../src/dsl.ts';

/** OP08-059 Alber. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_059: CardScript = {
  cardId: 'OP08-059',
  textHash: '02e08788dc95d7',
  verified: {
    source: 'cards/overrides/OP08-059.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may trash this Character: if your Leader is {Animal Kingdom Pirates} and you have 10 DON!!, play up to 1 [King] with cost 7 or less from your hand',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trashSelf: true,
        },
      ],
      effect: [
        {
          if: {
            all: [
              {
                leader: {
                  type: 'Animal Kingdom Pirates',
                },
              },
              {
                cmp: [
                  {
                    donOnField: 'you',
                  },
                  '>=',
                  10,
                ],
              },
            ],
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
                          name: 'King',
                        },
                        {
                          cost: {
                            lte: 7,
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
        },
      ],
    },
  ],
  rulings: [
    'the If is after the colon: Alber is trashed even when the Leader or DON!! count does not qualify, then nothing happens; the DON!! count is cost area plus given (R11 reading); the play is "up to 1" by name only',
  ],
};
