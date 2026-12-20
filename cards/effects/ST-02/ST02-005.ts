import type { CardScript } from '../../src/dsl.ts';

/** ST02-005 Killer. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST02_005: CardScript = {
  cardId: 'ST02-005',
  textHash: '095e7dae517ff7',
  verified: {
    source:
      'cards/overrides/ST02-005.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 3 } }] },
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
