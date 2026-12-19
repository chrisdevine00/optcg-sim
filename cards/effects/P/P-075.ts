import type { CardScript } from '../../src/dsl.ts';

/** P-075 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_075: CardScript = {
  cardId: 'P-075',
  textHash: '0503a17bdf75f3',
  verified: {
    source: 'cards/overrides/P-075.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Give up to 1 rested DON!! card to your Leader or 1 of your Characters',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
            },
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label:
        'If you have a Character with a cost of 8 or more on your field, draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { exists: { from: 'characters', owner: 'you', filter: { cost: { gte: 8 } } } },
          then: [
            { do: { draw: 1 } },
            { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: P-075 itself counts toward "a Character with a cost of 8 or more" when its current cost is 8 or more (QA-ST14 Q3, Q6); the draw and the trash are both inside the condition, read when the effect resolves',
  ],
};
