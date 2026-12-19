import type { CardScript } from '../../src/dsl.ts';

/** OP07-042 Gecko Moria. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_042: CardScript = {
  cardId: 'OP07-042',
  textHash: '17cd6cc8681618',
  verified: {
    source: 'cards/overrides/OP07-042.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'shield',
      label:
        "If your Leader has the {The Seven Warlords of the Sea} type and this Character would be removed from the field by your opponent's effect, you may place 1 of your other Characters (not [Gecko Moria]) at the bottom of its owner's deck instead",
      kind: 'replacement',
      oncePerTurn: true,
      conditions: [
        {
          leader: {
            type: 'The Seven Warlords of the Sea',
          },
        },
      ],
      replaces: {
        leaveField: {
          from: 'characters',
          owner: 'you',
          filter: {
            isSelf: true,
          },
        },
        cause: 'opponentEffect',
      },
      optional: true,
      instead: [
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: {
              not: {
                name: 'Gecko Moria',
              },
            },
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
    'QA-OP07 Q15: with no other Character than a [Gecko Moria] the replacement cannot be used (the payload is a cost that must be payable)',
    'reading: "other than [Gecko Moria]" excludes every Character named Gecko Moria, not only this card; the Once Per Turn is spent only when the replacement is used',
  ],
};
