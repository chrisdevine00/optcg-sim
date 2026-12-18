import type { CardScript } from '../../src/dsl.ts';

/** OP08-002 Marco. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_002: CardScript = {
  cardId: 'OP08-002',
  textHash: '10e2894f6dbd92',
  verified: {
    source: 'cards/overrides/OP08-002.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Draw 1, place 1 card from hand on top or bottom of the deck, then give up to 1 opposing Character -2000 power',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      effect: [
        { do: { draw: 1 } },
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', pick: { exactly: 1 } },
              to: { zone: 'deck', position: 'topOrBottom' },
            },
          },
        },
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP11-054): the placement is exactly 1 card, top or bottom by your choice; the -2000 is part of the "Then" and always follows',
  ],
};
