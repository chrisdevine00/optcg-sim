import type { CardScript } from '../../src/dsl.ts';

/** OP08-119 Kaido & Linlin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_119: CardScript = {
  cardId: 'OP08-119',
  textHash: '0f268719ad0d07',
  verified: {
    source: 'cards/overrides/OP08-119.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "DON!! -10: K.O. all other Characters, add the top deck card to your Life, trash up to 1 card from the top of the opponent's Life",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 10 }],
      effect: [
        { do: { ko: { from: 'characters', owner: 'any', filter: { isSelf: false } } } },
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
              what: { from: 'lifeTop', owner: 'opponent', pick: { upTo: 1 } },
              to: { zone: 'trash' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading R13: "all Characters other than this Character" is both players\' Characters',
    'the opposing Life card is trashed, not damage: no [Trigger]',
  ],
};
