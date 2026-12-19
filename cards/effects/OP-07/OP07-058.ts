import type { CardScript } from '../../src/dsl.ts';

/** OP07-058 Island of Women. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_058: CardScript = {
  cardId: 'OP07-058',
  textHash: '1d642199a73647',
  verified: {
    source: 'cards/overrides/OP07-058.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Trash 1 card from your hand and rest this Stage: if your Leader has the {Kuja Pirates} type, return up to 1 of your {Amazon Lily} or {Kuja Pirates} Characters to the hand',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Kuja Pirates',
            },
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
                    filter: {
                      any: [
                        {
                          type: 'Amazon Lily',
                        },
                        {
                          type: 'Kuja Pirates',
                        },
                      ],
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'hand',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so it is an effect condition: both costs stay paid with another Leader',
  ],
};
