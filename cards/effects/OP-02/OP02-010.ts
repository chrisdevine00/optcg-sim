import type { CardScript } from '../../src/dsl.ts';

/** OP02-010 Dogura. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_010: CardScript = {
  cardId: 'OP02-010',
  textHash: '161f5c86ed10d1',
  verified: {
    source: 'cards/overrides/OP02-010.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'You may rest this Character: play up to 1 red Character other than [Dogura] with a cost of 1 from your hand',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { color: 'Red' },
                    { cost: { eq: 1 } },
                    { not: { name: 'Dogura' } },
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
