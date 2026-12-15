import type { CardScript } from '../../src/dsl.ts';

/** ST37-015 You're the One Who's a Minnow!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_015: CardScript = {
  cardId: 'ST37-015',
  textHash: '04c8d8af392a6b',
  verified: {
    source: 'cards/overrides/ST37-015.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'If you only have {Alabasta} Characters, up to 1 of your Leader or Character cards gains +4000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          if: {
            all: [
              {
                exists: {
                  from: 'characters',
                  owner: 'you',
                },
              },
              {
                none: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    not: {
                      type: 'Alabasta',
                    },
                  },
                },
              },
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: 4000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Trash up to 1 of your opponent's Characters with 5000 power or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  power: {
                    lte: 5000,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'trash',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST37 ST37-015: with no Characters the [Counter] does nothing',
    'reading: the [Trigger] trashes, which is not a K.O. (no [On K.O.], and "cannot be K.O.\'d" does not stop it)',
  ],
};
