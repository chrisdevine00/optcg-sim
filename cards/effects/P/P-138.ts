import type { CardScript } from '../../src/dsl.ts';

/** P-138 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_138: CardScript = {
  cardId: 'P-138',
  textHash: '11f399d1983e53',
  verified: {
    source: 'cards/overrides/P-138.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'opp-turn-power',
      label: "[Opponent's Turn] This Character gains +2000 power",
      kind: 'permanent',
      conditions: [{ opponentsTurn: true }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 2000 } }],
    },
  ],
};
