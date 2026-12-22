import type { CardScript } from '../../src/dsl.ts';

/**
 * OP07-029 Basil Hawkins. Scripted from the verified text in cards/data (effect-dsl.md E-D1). The
 * payload "rest 1 of your opponent's Characters" is a payable cost (OP-07 wave G3): with no
 * opponent Character that can be rested it cannot be used (QA-OP07 Q12, Q33). The rest is an
 * effect of Hawkins's controller (reading R2 of docs/research/m6b-audit/OP-07.md).
 */
export const OP07_029: CardScript = {
  cardId: 'OP07-029',
  textHash: '0161e148111587',
  verified: {
    source: 'cards/overrides/OP07-029.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'With a {Supernovas} Leader, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [{ leader: { type: 'Supernovas' } }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Blocker' } }],
    },
    {
      id: 'shield',
      label:
        "Once per turn: instead of being removed by the opponent's effect, you may rest 1 of the opponent's Characters",
      kind: 'replacement',
      oncePerTurn: true,
      replaces: {
        leaveField: { from: 'characters', owner: 'you', filter: { isSelf: true } },
        cause: 'opponentEffect',
      },
      optional: true,
      instead: [{ rest: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } }],
    },
  ],
  rulings: [
    'QA-OP07 Q12: with no active opponent Character the replacement cannot be used',
    'QA-OP07 Q33: a Character that cannot be rested cannot be chosen',
    'Reading R2 (OP-07 audit): the rest is an effect of Hawkins\'s controller, so "cannot be rested by your opponent\'s effects" protects a Character and "rested by your opponent\'s effect" watchers see it',
    'Owner (OP-07.21, 2026-12-21): the opponent\'s own "would be rested" replacement (PRB02-006) is offered against the rest; Hawkins stays saved (his replacement was applied)',
  ],
};
