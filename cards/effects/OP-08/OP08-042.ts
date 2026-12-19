import type { CardScript } from '../../src/dsl.ts';

/** OP08-042 Edward Weevil. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_042: CardScript = {
  cardId: 'OP08-042',
  textHash: '15d87d701b90dd',
  verified: {
    source: 'cards/overrides/OP08-042.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] Return up to 1 Character with cost 3 or less to the owner's hand",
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
