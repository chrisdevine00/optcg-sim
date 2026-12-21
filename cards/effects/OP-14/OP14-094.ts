import type { CardScript } from '../../src/dsl.ts';

/** OP14-094 Mr.5(Gem). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP14_094: CardScript = {
  cardId: 'OP14-094',
  textHash: '10f1903e418311',
  verified: {
    source:
      'cards/overrides/OP14-094.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        'If there is a Character with a cost of 0 or a cost of 8 or more, draw 2 cards and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'any',
              filter: { any: [{ cost: { lte: 0 } }, { cost: { gte: 8 } }] },
            },
          },
          then: [
            { do: { draw: 2 } },
            { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
          ],
        },
      ],
    },
  ],
  rulings: [
    'as EB03-046 (M6b-Q90): "a Character" is any Character on either side, this one included, current cost; the draw and the trash are one sequence inside the guard, the trash is exactly 1 and may be a drawn card',
  ],
};
