import type { CardScript } from '../../src/dsl.ts';

/** EB06-045 Nami. Preview card (cards/preview/EB06-045.json): text from a reveal, may change. */
export const EB06_045: CardScript = {
  cardId: 'EB06-045',
  textHash: '1066fa13c51603',
  verified: {
    source: 'cards/preview/EB06-045.json (fan reveal page, not yet on the official card list)',
    date: '2026-12-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'With a {Straw Hat Crew} Leader, choose one: play up to 2 Characters with 1000 power other than [Nami] from your trash, or add up to 3 Characters with a cost of 4 or less from your trash to your hand',
      kind: 'auto',
      when: ['onPlay'],
      conditions: [{ leader: { type: 'Straw Hat Crew' } }],
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  play: {
                    what: {
                      from: 'trash',
                      owner: 'you',
                      filter: {
                        all: [
                          { category: ['Character'] },
                          { power: { eq: 1000 } },
                          { not: { name: 'Nami' } },
                        ],
                      },
                      pick: { upTo: 2 },
                    },
                  },
                },
              },
            ],
            [
              {
                do: {
                  move: {
                    what: {
                      from: 'trash',
                      owner: 'you',
                      filter: { all: [{ category: ['Character'] }, { cost: { lte: 4 } }] },
                      pick: { upTo: 3 },
                    },
                    to: { zone: 'hand' },
                  },
                },
              },
            ],
          ],
          labels: [
            'Play up to 2 Characters with 1000 power other than [Nami] from your trash',
            'Add up to 3 Characters with a cost of 4 or less from your trash to your hand',
          ],
        },
      ],
    },
  ],
};
