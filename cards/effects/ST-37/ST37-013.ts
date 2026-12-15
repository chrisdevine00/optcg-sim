import type { CardScript } from '../../src/dsl.ts';

/** ST37-013 Nefeltari Vivi & Karoo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_013: CardScript = {
  cardId: 'ST37-013',
  textHash: '12867fcb744870',
  verified: {
    source: 'cards/overrides/ST37-013.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-ko',
      label: 'Play up to 1 Character with a cost of 5 or less from your hand',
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
    },
    {
      id: 'activate',
      label:
        'You may trash 1 card from your hand: give up to 1 rested DON!! card to your Leader or 1 of your Characters; then, if your opponent has 5 or more cards in their hand, they trash 1',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
        {
          if: {
            cmp: [
              {
                hand: 'opponent',
              },
              '>=',
              5,
            ],
          },
          then: [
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
      ],
    },
  ],
  rulings: [
    'QA-ST37 ST37-013: the opponent chooses the card they trash',
    'reading: "Then" does not need the DON!! to have been given',
  ],
};
