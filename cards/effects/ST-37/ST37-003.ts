import type { CardScript } from '../../src/dsl.ts';

/** ST37-003 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_003: CardScript = {
  cardId: 'ST37-003',
  textHash: '01efb308b5ffa7',
  verified: {
    source: 'cards/overrides/ST37-003.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader has the {Alabasta} type, K.O. up to 1 of your opponent's Characters with 4000 base power or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              type: 'Alabasta',
            },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    basePower: {
                      lte: 4000,
                    },
                  },
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
