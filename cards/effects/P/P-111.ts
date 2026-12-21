import type { CardScript } from '../../src/dsl.ts';

/** P-111 Nico Robin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_111: CardScript = {
  cardId: 'P-111',
  textHash: '131e630508cf16',
  verified: { source: 'cards/overrides/P-111.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'cover',
      label:
        "[Once Per Turn] If your {Straw Hat Crew} Character would be removed from the field by your opponent's effect, you may rest 1 of your DON!! cards instead",
      kind: 'replacement',
      oncePerTurn: true,
      replaces: {
        leaveField: { from: 'characters', owner: 'you', filter: { type: 'Straw Hat Crew' } },
        cause: 'opponentEffect',
      },
      optional: true,
      instead: [{ rest: { from: 'donCostArea', owner: 'you', pick: { exactly: 1 } } }],
    },
  ],
  rulings: [
    "reading (audit R8): any removal by the opponent's effect (K.O., return, deck, trash), Nico Robin herself included; the DON!! rested is an active cost-area DON!!; Once Per Turn is spent when used (OP14-034 form with OP18-026's event)",
  ],
};
