import type { CardScript } from '../../src/dsl.ts';

/** P-098 Buggy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_098: CardScript = {
  cardId: 'P-098',
  textHash: '0ccd6dd80561d2',
  keywords: ['Blocker'],
  verified: {
    source: 'cards/overrides/P-098.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you do not have 5 Characters with a cost of 5 or more, place this Character at the bottom of the owner's deck",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                count: { from: 'characters', owner: 'you', filter: { cost: { gte: 5 } } },
              },
              '<',
              5,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: { from: 'characters', owner: 'you', filter: { isSelf: true } },
                  to: { zone: 'deck', position: 'bottom' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "reading: Buggy (cost 10) counts himself among the 5; current cost, your Characters only (OP09-051's second half)",
  ],
};
