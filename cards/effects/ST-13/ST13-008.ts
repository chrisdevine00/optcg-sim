import type { CardScript } from '../../src/dsl.ts';

/** ST13-008 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_008: CardScript = {
  cardId: 'ST13-008',
  textHash: '05f3620899238d',
  verified: {
    source: 'cards/overrides/ST13-008.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may trash 1 card from the top or bottom of your Life cards: K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trashLife: { n: 1, from: 'topOrBottom' } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (R12): a cost; the end is chosen before the card is seen; the trashed card is not damage (no [Trigger]); with 0 Life the cost cannot be paid (ST-10-14 wave G3)',
  ],
};
