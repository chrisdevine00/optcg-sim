import type { CardScript } from '../../src/dsl.ts';

/** EB06-022 Arlong. Preview card (cards/preview/EB06-022.json): text from a reveal, may change. */
export const EB06_022: CardScript = {
  cardId: 'EB06-022',
  textHash: '19eeca8fb459d9',
  verified: {
    source: 'cards/preview/EB06-022.json (fan reveal page, not yet on the official card list)',
    date: '2026-12-24',
  },
  abilities: [
    {
      id: 'rush',
      label: 'If your Leader has the {Fish-Man} type, gains [Rush]',
      kind: 'permanent',
      conditions: [{ leader: { type: 'Fish-Man' } }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
    },
    {
      id: 'on-play',
      label: 'Draw 3 cards and play up to 1 {Fish-Man} Character with a cost of 1 from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        { do: { draw: 3 } },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { type: 'Fish-Man' }, { cost: { eq: 1 } }],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
};
