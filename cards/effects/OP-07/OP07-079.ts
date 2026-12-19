import type { CardScript } from '../../src/dsl.ts';

/** OP07-079 Rob Lucci (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_079: CardScript = {
  cardId: 'OP07-079',
  textHash: '0f59164b01125c',
  verified: {
    source: 'cards/overrides/OP07-079.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "You may trash 2 cards from the top of your deck: give up to 1 of your opponent's Characters −1 cost during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ mill: 2 }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
