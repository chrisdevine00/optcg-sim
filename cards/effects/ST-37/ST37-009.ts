import type { CardScript } from '../../src/dsl.ts';

/** ST37-009 Igaram. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_009: CardScript = {
  cardId: 'ST37-009',
  textHash: '082c20db96735d',
  verified: {
    source: 'cards/overrides/ST37-009.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'shield',
      label:
        "If your {Alabasta} Character would be removed from the field by your opponent's effect, you may place this Character at the bottom of the owner's deck instead",
      kind: 'replacement',
      replaces: {
        leaveField: {
          from: 'characters',
          owner: 'you',
          filter: {
            type: 'Alabasta',
          },
        },
        cause: 'opponentEffect',
      },
      optional: true,
      instead: [
        {
          move: {
            from: 'self',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST37 ST37-009: it may replace its own removal',
    'QA-ST37 ST37-009: when it and another {Alabasta} Character would leave together, placing this one at the bottom saves the other',
  ],
};
