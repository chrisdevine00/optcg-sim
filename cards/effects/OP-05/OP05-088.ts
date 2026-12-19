import type { CardScript } from '../../src/dsl.ts';

/** OP05-088 Mansherry. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_088: CardScript = {
  cardId: 'OP05-088',
  textHash: '1ae762f76c7692',
  verified: {
    source: 'cards/overrides/OP05-088.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest 1 DON!!, rest this, place 2 trash cards at the bottom of the deck: add up to 1 black Character cost 3 to 5 from trash to hand',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restDon: 1,
        },
        {
          restSelf: true,
        },
        {
          move: {
            from: 'trash',
            owner: 'you',
            pick: {
              exactly: 2,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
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
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      color: 'Black',
                    },
                    {
                      cost: {
                        gte: 3,
                      },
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
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
};
