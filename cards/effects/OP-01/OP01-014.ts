import type { CardScript } from '../../src/dsl.ts';

/** OP01-014 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_014: CardScript = {
  cardId: 'OP01-014',
  textHash: '1687d8c3b67b48',
  verified: {
    source: 'cards/overrides/OP01-014.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      label:
        '[DON!! x1][On Block] Play up to 1 red Character with a cost of 2 or less from your hand',
      kind: 'auto',
      when: ['onBlock'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { color: 'Red' }, { cost: { lte: 2 } }],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q9: [Blocker] works with nothing to play; the pick is asked at max 0 (no hidden gate)',
    'QA-OP01 Q10: with 5 Characters the rule trash applies',
  ],
};
