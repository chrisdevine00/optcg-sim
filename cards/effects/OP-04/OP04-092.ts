import type { CardScript } from '../../src/dsl.ts';

/** OP04-092 Rebecca. */
export const OP04_092: CardScript = {
  cardId: 'OP04-092',
  textHash: '1df25a36da9d30',
  verified: {
    source: 'cards/overrides/OP04-092.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 3 cards from the top of your deck; reveal up to 1 {Dressrosa} card other than [Rebecca] and add it to your hand; trash the rest',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { all: [{ type: 'Dressrosa' }, { not: { name: 'Rebecca' } }] },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'trash',
            },
          },
        },
      ],
    },
  ],
};
