import type { CardScript } from '../../src/dsl.ts';

/** ST05-014 Buena Festa. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_014: CardScript = {
  cardId: 'ST05-014',
  textHash: '026cd95c151542',
  verified: {
    source:
      'cards/overrides/ST05-014.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 {FILM} type card other than [Buena Festa] and add it to your hand; the rest at the bottom in any order',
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
                  filter: { all: [{ type: 'FILM' }, { not: { name: 'Buena Festa' } }] },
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
