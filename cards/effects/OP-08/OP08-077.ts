import type { CardScript } from '../../src/dsl.ts';

/** OP08-077 Conquest of the Sea. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_077: CardScript = {
  cardId: 'OP08-077',
  textHash: '14db310a9c317a',
  verified: {
    source: 'cards/overrides/OP08-077.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'DON!! -2: with an {Animal Kingdom Pirates} or {Big Mom Pirates} Leader, K.O. up to 2 opposing Characters with cost 6 or less',
      kind: 'activate',
      when: 'main',
      cost: [{ donMinus: 2 }],
      effect: [
        {
          if: {
            leader: { any: [{ type: 'Animal Kingdom Pirates' }, { type: 'Big Mom Pirates' }] },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 6 } },
                  pick: { upTo: 2 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
