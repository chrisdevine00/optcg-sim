import type { CardScript } from '../../src/dsl.ts';

/** OP07-107 Franky. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_107: CardScript = {
  cardId: 'OP07-107',
  textHash: '1d962771f6bb63',
  verified: {
    source: 'cards/overrides/OP07-107.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Draw 1 card; then if you have 1 or less Life cards, play this card',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              1,
            ],
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'self',
                    owner: 'you',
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
    'reading (QA-OP07 Q29): the Life count is read after the draw; when it is 2 or more the card is not played and goes to the trash (the [Trigger] default)',
  ],
};
