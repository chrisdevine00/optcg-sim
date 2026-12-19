import type { CardScript } from '../../src/dsl.ts';

/** OP03-029 Chew. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_029: CardScript = {
  cardId: 'OP03-029',
  textHash: '0c3747b7afa39f',
  verified: {
    source: 'cards/overrides/OP03-029.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 4 } }] },
              pick: { upTo: 1 },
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
};
