import type { CardScript } from '../../src/dsl.ts';

/** ST13-004 Edward.Newgate. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_004: CardScript = {
  cardId: 'ST13-004',
  textHash: '17b06c8abf829a',
  verified: {
    source: 'cards/overrides/ST13-004.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Add 1 card from the top of your deck to the top of your Life cards; then look at all your Life cards, place 1 at the top of your deck and the rest back in your Life area in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: { from: 'deckTop', owner: 'you', pick: { exactly: 1 } },
              to: { zone: 'life', position: 'top' },
            },
          },
        },
        { do: { lookAtLife: { owner: 'you', n: 'all', place: 'anyOrder', toDeckTop: 1 } } },
      ],
    },
  ],
  rulings: [
    'QA-ST13 Q7: the cards placed back keep their face states (ST-10-14 wave G2)',
    'QA-ST13 Q8: a face-up card placed on the deck goes face-down',
    'reading (R11): the deck placement is mandatory (no "up to"); with 1 Life card it goes to the deck',
  ],
};
