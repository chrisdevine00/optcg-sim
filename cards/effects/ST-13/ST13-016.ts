import type { CardScript } from '../../src/dsl.ts';

/** ST13-016 Yamato. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_016: CardScript = {
  cardId: 'ST13-016',
  textHash: '1067a87c8d830d',
  verified: {
    source: 'cards/overrides/ST13-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at all your Life cards; place 1 at the top of your deck and place the rest back in your Life area in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { lookAtLife: { owner: 'you', n: 'all', place: 'anyOrder', toDeckTop: 1 } } }],
    },
  ],
  rulings: [
    'QA-ST13 Q12: the cards placed back keep their face states (ST-10-14 wave G2); a face-up card placed on the deck goes face-down (Q8 for ST13-004)',
    'reading (R11): mandatory when you have a Life card; with 1 it goes to the deck, with 0 nothing happens',
  ],
};
