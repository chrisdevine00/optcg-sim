import type { CardScript } from '../../src/dsl.ts';

/** OP05-059 Let Us Begin the World of Violence!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_059: CardScript = {
  cardId: 'OP05-059',
  textHash: '02c75667904036',
  verified: {
    source: 'cards/overrides/OP05-059.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your Leader is multicolored, draw 1; then return up to 1 Character with cost 5 or less to the owner's hand",
      kind: 'activate',
      when: 'main',
      effect: [
        { if: { leader: { multicolor: true } }, then: [{ do: { draw: 1 } }] },
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 5 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'If your Leader is multicolored, draw 2 cards',
      kind: 'trigger',
      effect: [{ if: { leader: { multicolor: true } }, then: [{ do: { draw: 2 } }] }],
    },
  ],
  rulings: [
    'Reading: "Then, return up to 1 Character" is not inside the multicolor condition (as OP05-115): the return happens whether or not the draw did',
  ],
};
