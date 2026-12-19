import type { CardScript } from '../../src/dsl.ts';

/** OP04-046 Queen. */
export const OP04_046: CardScript = {
  cardId: 'OP04-046',
  textHash: '04206459dcde34',
  verified: {
    source: 'cards/overrides/OP04-046.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader has the {Animal Kingdom Pirates} type, look at 7; reveal a total of up to 2 [Plague Rounds] or [Ice Oni] to your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { type: 'Animal Kingdom Pirates' } },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 7,
                  take: [
                    {
                      pick: { upTo: 2 },
                      filter: { any: [{ name: 'Plague Rounds' }, { name: 'Ice Oni' }] },
                      reveal: true,
                      to: 'hand',
                    },
                  ],
                  rest: 'bottomAnyOrder',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q33: two of one name may be taken ("a total of up to 2"); the Leader check is on a public fact',
  ],
};
