import type { CardScript } from '../../src/dsl.ts';

/** OP02-106 Tsuru. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_106: CardScript = {
  cardId: 'OP02-106',
  textHash: '0272cec16060ad',
  verified: {
    source:
      'cards/overrides/OP02-106.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Give up to 1 of your opponent's Characters -2 cost during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
