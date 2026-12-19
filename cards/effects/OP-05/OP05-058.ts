import type { CardScript } from '../../src/dsl.ts';

/** OP05-058 It's a Waste of Human Life!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_058: CardScript = {
  cardId: 'OP05-058',
  textHash: '171ceec6adc86c',
  verified: {
    source: 'cards/overrides/OP05-058.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Place all Characters with cost 3 or less at the bottom of the owner's deck; then each player trashes down to 5 cards",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'you', filter: { cost: { lte: 3 } } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'opponent', filter: { cost: { lte: 3 } } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
        {
          forEach: { sum: [{ hand: 'you' }, -5] },
          do: [{ do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } }],
        },
        {
          forEach: { sum: [{ hand: 'opponent' }, -5] },
          do: [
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
    {
      id: 'trigger',
      label: "Place all Characters with cost 2 or less at the bottom of the owner's deck",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'opponent', filter: { cost: { lte: 2 } } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'you', filter: { cost: { lte: 2 } } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q23: the turn player trashes from their hand first, then the other player',
    'QA-OP05 Q24: the turn player places their Characters first and orders them, then the other player; two moves (one per owner) so each owner orders their own',
    "Reading R8: the [Trigger] resolves on the opponent's turn, so the opponent (the turn player) places and orders first",
  ],
};
