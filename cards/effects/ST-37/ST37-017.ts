import type { CardScript } from '../../src/dsl.ts';

/** ST37-017 I'm Gonna Defeat You!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_017: CardScript = {
  cardId: 'ST37-017',
  textHash: '1bcf794a2b8014',
  verified: {
    source: 'cards/overrides/ST37-017.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If you only have {Alabasta} Characters, trash up to 1 of your opponent's Characters with 10000 base power or less",
      kind: 'activate',
      when: 'main',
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
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      basePower: {
                        lte: 10000,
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
    },
    {
      id: 'trigger',
      label:
        "Give up to 1 of your opponent's Leader or Character cards -3000 power during this turn",
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST37 ST37-017: with no Characters the [Main] does nothing'],
};
