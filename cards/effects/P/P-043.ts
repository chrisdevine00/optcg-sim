import type { CardScript } from '../../src/dsl.ts';

/** P-043 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_043: CardScript = {
  cardId: 'P-043',
  textHash: '1ea91743b95e1c',
  verified: {
    source: 'cards/overrides/P-043.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Return up to 1 Character with a cost of 3 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 3 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: a Character of either player (the text names no owner), as OP14-058; Luffy himself has cost 7 so is not a pick',
  ],
};
