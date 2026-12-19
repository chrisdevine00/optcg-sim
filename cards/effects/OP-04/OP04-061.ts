import type { CardScript } from '../../src/dsl.ts';

/** OP04-061 Tom. */
export const OP04_061: CardScript = {
  cardId: 'OP04-061',
  textHash: '1c84d79d8a8538',
  verified: {
    source: 'cards/overrides/OP04-061.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may trash this Character: if your Leader has the {Water Seven} type, add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trashSelf: true }],
      effect: [
        {
          if: { leader: { type: 'Water Seven' } },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so Tom stays trashed with another Leader (as OP07-074)',
  ],
};
