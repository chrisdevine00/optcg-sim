import type { CardScript } from '../../src/dsl.ts';

/** OP05-100 Enel. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_100: CardScript = {
  cardId: 'OP05-100',
  textHash: '181ea250e579de',
  verified: {
    source: 'cards/overrides/OP05-100.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'stay',
      label:
        'If this Character would leave the field, you may trash 1 card from the top of your Life instead (negated while a {Monkey.D.Luffy} Character is on the field)',
      kind: 'replacement',
      oncePerTurn: true,
      conditions: [
        {
          none: {
            from: 'characters',
            owner: 'any',
            filter: {
              name: 'Monkey.D.Luffy',
            },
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
        cause: 'any',
      },
      optional: true,
      instead: [
        {
          trashLife: 1,
        },
      ],
    },
  ],
};
