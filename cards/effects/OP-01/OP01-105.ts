import type { CardScript } from '../../src/dsl.ts';

/** OP01-105 Bao Huang. Scripted from the verified text in cards/data (OP-01 wave G2). */
export const OP01_105: CardScript = {
  cardId: 'OP01-105',
  textHash: '07aed2fc17db8d',
  verified: {
    source:
      'cards/overrides/OP01-105.json (official OP-01 card list, series 569101, read 2026-12-19)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Choose 2 cards from your opponent's hand; your opponent reveals those cards",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            select: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'you',
              blind: true,
              reveal: true,
              pick: { exactly: 2 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP01 Q85: the cards are chosen without seeing the opponent's hand (here: at random, seeded)",
    'QA-OP01 Q86: the opponent may reorder their hand first (the same information as a random pick)',
    'QA-OP01 Q87: the 2 cards are chosen together and revealed together',
    'reading: with fewer than 2 cards in that hand, all of them are revealed; with none, nothing',
  ],
};
