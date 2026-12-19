import type { CardScript } from '../../src/dsl.ts';

/** OP05-112 Captain McKinley. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_112: CardScript = {
  cardId: 'OP05-112',
  textHash: '0dd587dfbcd527',
  verified: {
    source: 'cards/overrides/OP05-112.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: 'Play up to 1 {Sky Island} Character cost 1 from your hand',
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
                      type: 'Sky Island',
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
            },
          },
        },
      ],
    },
  ],
};
