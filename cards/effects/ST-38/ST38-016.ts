import type { CardScript } from '../../src/dsl.ts';

/** ST38-016 Do You Realize Who I Am?!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_016: CardScript = {
  cardId: 'ST38-016',
  textHash: '182116a8f280ae',
  verified: {
    source: 'cards/overrides/ST38-016.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'main',
      label:
        'You may rest 1 of your DON!! cards: add up to 1 card with a type including "Baroque Works" from your trash to your hand',
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  typeIncludes: 'Baroque Works',
                },
                pick: {
                  upTo: 1,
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
    {
      id: 'counter',
      label:
        'If you have 10 or more cards in your trash, up to 1 of your Leader or Character cards gains +4000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          if: {
            cmp: [
              {
                trash: 'you',
              },
              '>=',
              10,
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
  ],
  rulings: [
    'QA-ST38 ST38-016: the Event is in the trash when its [Counter] resolves, so 9 other cards are enough',
    'reading: for the same reason the [Main] may add this very card back to the hand',
  ],
};
