import type { CardScript } from '../../src/dsl.ts';

/** OP07-119 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_119: CardScript = {
  cardId: 'OP07-119',
  textHash: '08e3aa85257075',
  verified: {
    source: 'cards/overrides/OP07-119.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Add up to 1 card from the top of your deck to the top of your Life; then if you have 2 or less Life cards, this Character gains [Rush] during this turn',
      effect: [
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
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              2,
            ],
          },
          then: [
            {
              do: {
                grant: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (QA-OP07 Q31): the Life count is read after the add and the Rush is gained also when no card was added',
  ],
};
