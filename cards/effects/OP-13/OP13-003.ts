import type { CardScript } from '../../src/dsl.ts';

/** OP13-003 Gol.D.Roger (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP13_003: CardScript = {
  cardId: 'OP13-003',
  textHash: '0a21eb15a7282f',
  verified: {
    source:
      'cards/overrides/OP13-003.json (Limitless, 2026-11-24; the official list as the held audit read it, 2026-12-21)',
    date: '2026-12-21',
  },
  rules: [{ donPhaseToLeader: 1 }],
  abilities: [
    {
      id: 'few-don',
      label: 'If you have 9 or less DON!! cards on your field, give this Leader −2000 power',
      kind: 'permanent',
      conditions: [{ cmp: [{ donOnField: 'you' }, '<=', 9] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: -2000 } }],
    },
  ],
  rulings: [
    "QA-OP13 Q4: with no DON!! on the field before the DON!! Phase (the first player's first turn), nothing is given (held wave G2, `rules.donPhaseToLeader`)",
    'reading (held audit R8): mandatory; "any DON!! cards on your field" counts given DON!! too, read before placing; the give fires "when DON!! is given" watchers; a negated Leader gives nothing',
  ],
};
