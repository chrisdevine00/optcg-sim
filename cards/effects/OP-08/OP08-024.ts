import type { CardScript } from '../../src/dsl.ts';

/** OP08-024 Concelot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_024: CardScript = {
  cardId: 'OP08-024',
  textHash: '0cadd003dfdbff',
  verified: {
    source: 'cards/overrides/OP08-024.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'Up to 1 opponent rested Character with cost 4 or less skips its next Refresh Phase',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            skipRefresh: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 4,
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
      ],
    },
  ],
};
