import type { CardScript } from '../../src/dsl.ts';

/** OP08-020 Drum Kingdom. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_020: CardScript = {
  cardId: 'OP08-020',
  textHash: '17068dda61a1f6',
  verified: {
    source: 'cards/overrides/OP08-020.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-turn-power',
      label: "[Opponent's Turn] Your {Drum Kingdom} Characters gain +1000 power",
      kind: 'permanent',
      conditions: [
        {
          opponentsTurn: true,
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: {
                type: 'Drum Kingdom',
              },
              pick: {
                upTo: 1,
              },
            },
            amount: 1000,
          },
        },
      ],
    },
  ],
};
