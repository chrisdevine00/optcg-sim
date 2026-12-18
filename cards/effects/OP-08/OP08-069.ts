import type { CardScript } from '../../src/dsl.ts';

/** OP08-069 Charlotte Linlin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_069: CardScript = {
  cardId: 'OP08-069',
  textHash: '0607a42a21ee2c',
  verified: {
    source: 'cards/overrides/OP08-069.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! -1, trash 1 card: add the top deck card to your Life, then add up to 1 opposing Character with cost 6 or less to the top or bottom of their Life face-up',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }, { trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            move: {
              what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
              to: { zone: 'life', position: 'top' },
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 6 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'life', position: 'topOrBottom', faceUp: true },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading R6: one optional cost list paid in full; you choose the end of the opponent's Life",
  ],
};
