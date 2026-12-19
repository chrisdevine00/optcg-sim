import type { CardScript } from '../../src/dsl.ts';

/** ST13-005 Emporio.Ivankov. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_005: CardScript = {
  cardId: 'ST13-005',
  textHash: '0c9747c86bea5c',
  verified: {
    source: 'cards/overrides/ST13-005.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        'You may trash 1 card from the top or bottom of your Life cards: reveal up to 1 Character card with a cost of 5 from your hand and add it to the top of your Life cards face-down',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trashLife: { n: 1, from: 'topOrBottom' } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ category: ['Character'] }, { cost: { eq: 5 } }] },
                pick: { upTo: 1 },
                reveal: true,
              },
              to: { zone: 'life', position: 'top' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (R12): a cost; the end is chosen before the card is seen; the trashed card is not damage (no [Trigger]); the hand card is revealed, then goes face-down (ST-10-14 wave G3)',
  ],
};
