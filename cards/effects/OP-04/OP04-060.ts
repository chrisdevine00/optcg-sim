import type { CardScript } from '../../src/dsl.ts';

/** OP04-060 Crocodile. */
export const OP04_060: CardScript = {
  cardId: 'OP04-060',
  textHash: '1b16d3f6761c54',
  verified: {
    source: 'cards/overrides/OP04-060.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! \u22122: if your Leader\'s type includes "Baroque Works", add up to 1 card from the top of your deck to the top of your Life cards',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 2 }],
      effect: [
        {
          if: { leader: { typeIncludes: 'Baroque Works' } },
          then: [
            {
              do: {
                move: {
                  what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
                  to: { zone: 'life', position: 'top' },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'attack',
      label: '[Once Per Turn] DON!! \u22121: draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [{ donMinus: 1 }],
      effect: [
        { do: { draw: 1 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
  rulings: [
    'reading: both DON!! costs are optional; the Leader check follows the colon, so the DON!! is returned even with another Leader',
  ],
};
