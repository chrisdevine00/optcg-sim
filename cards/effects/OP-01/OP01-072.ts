import type { CardScript } from '../../src/dsl.ts';

/** OP01-072 Smiley. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_072: CardScript = {
  cardId: 'OP01-072',
  textHash: '08773bb74a61ad',
  verified: {
    source: 'cards/overrides/OP01-072.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'hand-power',
      label: '[DON!! x1][Your Turn] This Character gains +1000 power for every card in your hand',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      apply: [
        {
          power: {
            target: { from: 'self', owner: 'you' },
            amount: { mul: [{ hand: 'you' }, 1000] },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q57: read continuously: a Counter that changes your hand size changes the power in the Damage Step',
  ],
};
