import type { CardScript } from '../../src/dsl.ts';

/** ST38-003 Ms. All Sunday. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_003: CardScript = {
  cardId: 'ST38-003',
  textHash: '030c2af238251f',
  verified: {
    source: 'cards/overrides/ST38-003.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Your opponent trashes 1 card from their hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'opponent',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'on-ko',
      label:
        'Play up to 1 Character with a type including "Baroque Works" and a cost of 5 or less other than [Ms. All Sunday] from your hand; then give up to 1 of your opponent\'s Characters -2000 power during this turn',
      kind: 'auto',
      when: ['onKO'],
      effect: [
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
                      typeIncludes: 'Baroque Works',
                    },
                    {
                      cost: {
                        lte: 5,
                      },
                    },
                    {
                      not: {
                        name: 'Ms. All Sunday',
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
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST38 ST38-003: the -2000 may be given without playing a Character'],
};
