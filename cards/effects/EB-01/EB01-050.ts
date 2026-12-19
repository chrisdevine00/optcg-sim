import type { CardScript } from '../../src/dsl.ts';

/** EB01-050 ...I Want to Live!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_050: CardScript = {
  cardId: 'EB01-050',
  textHash: '15f0e9ea1de712',
  verified: {
    source: 'cards/overrides/EB01-050.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'If you have 30 or more cards in your trash, add up to 1 card from the top of your deck to the top of your Life cards',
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
              30,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'deckTop',
                    owner: 'you',
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'life',
                    position: 'top',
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
    'reading (R13, CR 8-4-2, QA-OP05 Q36): the Event itself is in the trash when its effect resolves, so 29 cards before it is enough',
  ],
};
