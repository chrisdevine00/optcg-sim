import type { CardScript } from '../../src/dsl.ts';

/** OP02-062 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_062: CardScript = {
  cardId: 'OP02-062',
  textHash: '0e36c7a42940be',
  verified: {
    source:
      'cards/overrides/OP02-062.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play-when-attacking',
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      label:
        "You may trash 2 cards from your hand: return up to 1 Character with a cost of 4 or less to the owner's hand; then this Character gains [Double Attack] this turn",
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 4 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Double Attack',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
