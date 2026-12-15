import type { CardScript } from '../../src/dsl.ts';

/** ST37-010 Koza. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_010: CardScript = {
  cardId: 'ST37-010',
  textHash: '0e5b1750afe37e',
  verified: {
    source: 'cards/overrides/ST37-010.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'on-ko',
      label: 'Your opponent trashes 1 card from their hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'opponent',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST37 ST37-010: the opponent chooses the card they trash'],
};
