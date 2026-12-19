import type { CardScript } from '../../src/dsl.ts';

/** EB01-036 Minochihuahua. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_036: CardScript = {
  cardId: 'EB01-036',
  textHash: '1f2af3c35ea0af',
  verified: {
    source: 'cards/overrides/EB01-036.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'on-ko',
      label:
        'If your Leader has the {Impel Down} type, add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            leader: {
              type: 'Impel Down',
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
};
