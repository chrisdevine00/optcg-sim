import type { CardScript } from '../../src/dsl.ts';

/** OP07-112 Lucy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_112: CardScript = {
  cardId: 'OP07-112',
  textHash: '0866c4284cdb93',
  verified: {
    source: 'cards/overrides/OP07-112.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
          },
        },
      ],
      label:
        "Add 1 Life card to your hand: you may rest up to 1 of the opponent's Characters with cost 4 or less; then if you have 1 or less Life cards, add the top card of your deck to your Life",
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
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
              1,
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
    'reading (R12): the Life count is read after the cost took a Life card, and the add does not depend on the rest having happened (the rest is "up to 1")',
  ],
};
