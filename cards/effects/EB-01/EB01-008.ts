import type { CardScript } from '../../src/dsl.ts';

/** EB01-008 LittleOars Jr.. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_008: CardScript = {
  cardId: 'EB01-008',
  textHash: '0c78d2e8d803ef',
  verified: {
    source: 'cards/overrides/EB01-008.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'ko-shield',
      label:
        "[Once Per Turn] If this Character would be K.O.'d by an effect, you may trash 1 Event or Stage from your hand instead",
      kind: 'replacement',
      oncePerTurn: true,
      optional: true,
      replaces: {
        ko: {
          from: 'characters',
          owner: 'you',
          filter: {
            isSelf: true,
          },
        },
        cause: 'effect',
      },
      instead: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: {
              category: ['Event', 'Stage'],
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-EB01 EB01-008: not offered with no Event or Stage in hand'],
};
