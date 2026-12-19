import type { CardScript } from '../../src/dsl.ts';

/** OP08-045 Thatch. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_045: CardScript = {
  cardId: 'OP08-045',
  textHash: '1b1b7b2bcbe8c9',
  verified: {
    source: 'cards/overrides/OP08-045.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'shield',
      label:
        "If this Character would be removed from the field by your opponent's effect or K.O.'d, trash it and draw 1 card instead",
      kind: 'replacement',
      replaces: [
        {
          leaveField: {
            from: 'characters',
            owner: 'you',
            filter: {
              isSelf: true,
            },
          },
          cause: 'opponentEffect',
        },
        {
          ko: {
            from: 'characters',
            owner: 'you',
            filter: {
              isSelf: true,
            },
          },
        },
      ],
      optional: false,
      instead: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'you',
                filter: {
                  isSelf: true,
                },
                pick: {
                  exactly: 1,
                },
              },
              to: {
                zone: 'trash',
              },
            },
          },
        },
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: [
    "reading R5: mandatory; any K.O. (battle, either player's effect, cost) or a removal by the opponent's effect; a trash is not a K.O. (QA-OP08 Q12)",
  ],
};
