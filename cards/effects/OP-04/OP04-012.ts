import type { CardScript } from '../../src/dsl.ts';

/** OP04-012. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_012: CardScript = {
  cardId: 'OP04-012',
  textHash: '164ccecb9fa990',
  verified: {
    source: 'cards/overrides/OP04-012.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'power-up',
      label:
        '[Your Turn] All of your {Alabasta} Characters other than this Character gain +1000 power',
      kind: 'permanent',
      conditions: [{ yourTurn: true }],
      apply: [
        {
          power: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: { all: [{ type: 'Alabasta' }, { isSelf: false }] },
            },
            amount: 1000,
          },
        },
      ],
    },
  ],
};
