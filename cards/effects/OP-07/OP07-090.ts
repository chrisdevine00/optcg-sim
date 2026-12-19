import type { CardScript } from '../../src/dsl.ts';

/**
 * OP07-090 Morgans. Scripted from the verified text in cards/data (effect-dsl.md E-D1). "Reveals
 * their hand" is the OP-07 wave G2 action `revealHand`: the cards in the opponent's hand after the
 * trash are shown; the card drawn afterwards is not (QA-OP07 Q22).
 */
export const OP07_090: CardScript = {
  cardId: 'OP07-090',
  textHash: '108677e15c71a1',
  verified: {
    source: 'cards/overrides/OP07-090.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Your opponent trashes 1 card from their hand and reveals their hand, then draws 1 card',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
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
        { do: { revealHand: 'opponent' } },
        { do: { draw: 1, player: 'opponent' } },
      ],
    },
  ],
  rulings: ['QA-OP07 Q22: the card the opponent draws afterwards is not revealed'],
};
