import type { CardScript } from '../../src/dsl.ts';

/** OP02-067 Arabesque Brick Fist. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_067: CardScript = {
  cardId: 'OP02-067',
  textHash: '13612d6a7477bb',
  verified: {
    source:
      'cards/overrides/OP02-067.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label: "Return up to 1 Character with a cost of 4 or less to the owner's hand",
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
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Activate this card's [Main] effect",
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
};
