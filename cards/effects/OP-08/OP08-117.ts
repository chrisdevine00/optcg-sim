import type { CardScript } from '../../src/dsl.ts';

/** OP08-117 Burn Blade. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_117: CardScript = {
  cardId: 'OP08-117',
  textHash: '0348f474b1464f',
  verified: {
    source: 'cards/overrides/OP08-117.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may trash 1 card from the top of your Life cards: K.O. up to 1 of your opponent's Characters with a cost of 7 or less",
      kind: 'activate',
      when: 'main',
      cost: [
        {
          trashLife: 1,
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 7,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        'You may add 1 card from the top of your Life cards to your hand: add up to 1 card from your hand to the top of your Life cards',
      kind: 'trigger',
      cost: [
        {
          lifeToHand: {
            from: 'top',
            n: 1,
          },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'hand',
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
};
