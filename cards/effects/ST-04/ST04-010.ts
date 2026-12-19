import type { CardScript } from '../../src/dsl.ts';

/** ST04-010 Who's.Who. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_010: CardScript = {
  cardId: 'ST04-010',
  textHash: '1c9cc369fed8fd',
  verified: {
    source:
      'cards/overrides/ST04-010.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
