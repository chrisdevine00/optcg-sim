import type { CardScript } from '../../src/dsl.ts';

/** OP01-070 Dracule Mihawk. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_070: CardScript = {
  cardId: 'OP01-070',
  textHash: '13f364472251da',
  verified: {
    source: 'cards/overrides/OP01-070.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] Place up to 1 Character with a cost of 7 or less at the bottom of the owner's deck",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 7 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP01 Q55: your own Character may be placed (owner any)'],
};
