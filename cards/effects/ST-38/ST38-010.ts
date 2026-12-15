import type { CardScript } from '../../src/dsl.ts';

/** ST38-010 Mr.2.Bon.Kurei(Bentham). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_010: CardScript = {
  cardId: 'ST38-010',
  textHash: '06aba2f4f435ca',
  verified: {
    source: 'cards/overrides/ST38-010.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        'Play up to 1 Character with a type including "Baroque Works" and a cost of 5 or less from your hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      typeIncludes: 'Baroque Works',
                    },
                    {
                      cost: {
                        lte: 5,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
};
