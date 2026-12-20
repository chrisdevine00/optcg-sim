import type { CardScript } from '../../src/dsl.ts';

/** ST08-005 Shanks. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_005: CardScript = {
  cardId: 'ST08-005',
  textHash: '1184d8074bd995',
  verified: {
    source:
      'cards/overrides/ST08-005.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'You may trash 1 card from your hand: K.O. all Characters with a cost of 1 or less',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: { from: 'characters', owner: 'any', filter: { cost: { lte: 1 } } },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-ST08 Q2: every Character of both players with a cost of 1 or less is K.O.'d, yours included, with no choice",
  ],
};
