import type { CardScript } from '../../src/dsl.ts';

/** OP05-082 Shirahoshi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_082: CardScript = {
  cardId: 'OP05-082',
  textHash: '04fba4c36bc9b5',
  verified: {
    source: 'cards/overrides/OP05-082.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character and place 2 cards from your trash at the bottom of your deck: if your opponent has 6 or more cards in hand, they trash 1',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        { restSelf: true },
        {
          move: { from: 'trash', owner: 'you', pick: { exactly: 2 } },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [
        {
          if: { cmp: [{ hand: 'opponent' }, '>=', 6] },
          then: [
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'opponent',
                  chooser: 'opponent',
                  pick: { exactly: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q29: the cost may be paid when the opponent has 5 or fewer cards in hand; then the opponent trashes nothing',
  ],
};
