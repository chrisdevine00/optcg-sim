import type { CardScript } from '../../src/dsl.ts';

/** OP05-033 Baby 5. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_033: CardScript = {
  cardId: 'OP05-033',
  textHash: '152f1872f41e0d',
  verified: {
    source: 'cards/overrides/OP05-033.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Rest 1 DON!! and this Character: play up to 1 {Donquixote Pirates} Character with a cost of 2 or less from your hand',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restDon: 1,
        },
        {
          restSelf: true,
        },
      ],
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
                      type: 'Donquixote Pirates',
                    },
                    {
                      cost: {
                        lte: 2,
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
};
