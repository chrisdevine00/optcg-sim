import type { CardScript } from '../../src/dsl.ts';

/** OP07-074 Monda. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_074: CardScript = {
  cardId: 'OP07-074',
  textHash: '1d71b7ce041516',
  verified: {
    source: 'cards/overrides/OP07-074.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        'You may trash this Character: if your Leader has the {Foxy Pirates} type, add up to 1 DON!! card from your DON!! deck and rest it',
      cost: [
        {
          trashSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Foxy Pirates',
            },
          },
          then: [
            {
              do: {
                addDon: [
                  {
                    n: 1,
                    state: 'rested',
                    upTo: true,
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so it is an effect condition: Monda stays trashed with another Leader',
  ],
};
