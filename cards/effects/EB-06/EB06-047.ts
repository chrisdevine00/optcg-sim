import type { CardScript } from '../../src/dsl.ts';

/** EB06-047 Monkey.D.Luffy. Preview card (cards/preview/EB06-047.json): text from a reveal, may change. */
export const EB06_047: CardScript = {
  cardId: 'EB06-047',
  textHash: '122fa8c3b377db',
  verified: {
    source: 'cards/preview/EB06-047.json (fan reveal page, not yet on the official card list)',
    date: '2026-12-24',
  },
  abilities: [
    {
      id: 'trash-self',
      label:
        'You may trash this Character: play up to 1 [Monkey.D.Luffy] with 1000 power from your trash',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trashSelf: true }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { name: 'Monkey.D.Luffy' },
                    { power: { eq: 1000 } },
                  ],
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
