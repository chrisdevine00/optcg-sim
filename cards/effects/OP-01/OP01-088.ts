import type { CardScript } from '../../src/dsl.ts';

/** OP01-088 Desert Spada. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_088: CardScript = {
  cardId: 'OP01-088',
  textHash: '1048331c334fe3',
  verified: {
    source: 'cards/overrides/OP01-088.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle; then look at 3 and place them at the top or bottom in any order',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [],
              rest: 'topOrBottomAnyOrder',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: '[Trigger] Draw 2 cards and trash 1 card from your hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            draw: 2,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q70: all 3 to the top or all to the bottom, in an order you choose; Q71: usable with 2 or fewer cards in the deck',
  ],
};
