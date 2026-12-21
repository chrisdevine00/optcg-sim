import type { CardScript } from '../../src/dsl.ts';

/** ST15-005 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST15_005: CardScript = {
  cardId: 'ST15-005',
  textHash: '12304fd6005edb',
  verified: {
    source:
      'cards/overrides/ST15-005.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'rush',
      label: 'If your Leader\'s type includes "Whitebeard Pirates", this Character gains [Rush]',
      kind: 'permanent',
      conditions: [{ leader: { typeIncludes: 'Whitebeard Pirates' } }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
    },
    {
      id: 'shield',
      label:
        "Once per turn: instead of this Character being removed from the field by your opponent's effect, you may give it -2000 power this turn",
      kind: 'replacement',
      oncePerTurn: true,
      replaces: {
        leaveField: { from: 'characters', owner: 'you', filter: { isSelf: true } },
        cause: 'opponentEffect',
      },
      optional: true,
      instead: [
        {
          do: {
            power: {
              target: { from: 'self', owner: 'you' },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'as PRB02-002: the replacement is not gated on whose turn it is; Once Per Turn is spent when the replacement is used',
  ],
};
