import type { CardScript } from '../../src/dsl.ts';

/** OP03-095 Soap Sheep. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_095: CardScript = {
  cardId: 'OP03-095',
  textHash: '0edbc1f6919e68',
  verified: {
    source: 'cards/overrides/OP03-095.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "[Main] Give up to 2 of your opponent's Characters -2 cost during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 2,
                },
              },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: '[Trigger] Your opponent trashes 1 card from their hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'opponent',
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
    'QA-OP03 Q39: two different Characters, each -2 cost this turn; -4 cost on one Character is not possible',
    '[Trigger]: the opponent of the player who activated it chooses which card of their own to trash; with an empty hand nothing happens',
  ],
};
