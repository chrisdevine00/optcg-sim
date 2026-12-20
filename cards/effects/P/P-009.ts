import type { CardScript } from '../../src/dsl.ts';

/** P-009 Trafalgar Law. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_009: CardScript = {
  cardId: 'P-009',
  textHash: '1f0c8217a7dfd7',
  verified: {
    source:
      'cards/overrides/P-009.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'If your opponent has 6 or more cards in their hand, your opponent adds 1 card from their Life area to their hand',
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'opponent',
              },
              '>=',
              6,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'lifeTop',
                    owner: 'opponent',
                    pick: {
                      exactly: 1,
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
    },
  ],
  rulings: [
    'audit R7: the top Life card, not damage (no [Trigger]); QA-PROMO Q7: no win at 0 Life; Q8: mandatory with 6 or more cards',
  ],
};
