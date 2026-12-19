import type { CardScript } from '../../src/dsl.ts';

/** OP05-089 Saint Mjosgard. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_089: CardScript = {
  cardId: 'OP05-089',
  textHash: '1955b27c9dd6cd',
  verified: {
    source: 'cards/overrides/OP05-089.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest 1 DON!!, rest this and 1 of your Characters: add up to 1 black Character cost 1 from trash to hand',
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
          rest: {
            from: 'characters',
            owner: 'you',
            filter: {
              isSelf: false,
            },
            pick: {
              exactly: 1,
            },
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
                        eq: 1,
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
