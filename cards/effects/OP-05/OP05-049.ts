import type { CardScript } from '../../src/dsl.ts';

/** OP05-049 Haccha. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_049: CardScript = {
  cardId: 'OP05-049',
  textHash: '0623b6792d982f',
  verified: {
    source: 'cards/overrides/OP05-049.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] Return up to 1 Character with a cost of 3 or less to its owner's hand",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 3,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
};
