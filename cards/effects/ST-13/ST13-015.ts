import type { CardScript } from '../../src/dsl.ts';

/** ST13-015 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_015: CardScript = {
  cardId: 'ST13-015',
  textHash: '1c88f57c08e009',
  verified: {
    source: 'cards/overrides/ST13-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '[Once Per Turn] This Character gains +2000 power until the start of your next turn; then, if you have 1 or more Life cards, draw 1 card and trash 1 card from the top of your Life cards',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            power: {
              target: { from: 'self', owner: 'you' },
              amount: 2000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
        {
          if: { cmp: [{ life: 'you' }, '>=', 1] },
          then: [
            { do: { draw: 1 } },
            {
              do: {
                move: {
                  what: { from: 'lifeTop', owner: 'you', pick: { exactly: 1 } },
                  to: { zone: 'trash' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (R17): the draw and the Life trash are both inside the "if you have 1 or more Life cards" condition, read when the Then resolves; the Life trash is not damage (no [Trigger]) and the card goes face up to the trash',
  ],
};
