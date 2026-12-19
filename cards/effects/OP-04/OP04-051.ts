import type { CardScript } from '../../src/dsl.ts';

/** OP04-051 Who's.Who. */
export const OP04_051: CardScript = {
  cardId: 'OP04-051',
  textHash: '0e1dc9af937574',
  verified: {
    source: 'cards/overrides/OP04-051.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Look at 5; reveal up to 1 {Animal Kingdom Pirates} card other than [Who's.Who] to your hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [{ type: 'Animal Kingdom Pirates' }, { not: { name: "Who's.Who" } }],
                  },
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
};
