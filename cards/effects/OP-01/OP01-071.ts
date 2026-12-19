import type { CardScript } from '../../src/dsl.ts';

/** OP01-071 Jinbe. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_071: CardScript = {
  cardId: 'OP01-071',
  textHash: '046da84a5c1036',
  verified: {
    source: 'cards/overrides/OP01-071.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck",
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
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: '[Trigger] Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: ['QA-OP01 Q56: your own Character may be placed (owner any)'],
};
