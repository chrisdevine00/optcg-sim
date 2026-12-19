import type { CardScript } from '../../src/dsl.ts';

/** OP08-012 Lapins. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_012: CardScript = {
  cardId: 'OP08-012',
  textHash: '1e13a52409650a',
  verified: {
    source: 'cards/overrides/OP08-012.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x2] If your Leader has {Drum Kingdom}, K.O. up to 1 opposing Character with 4000 power or less',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          if: { leader: { type: 'Drum Kingdom' } },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { power: { lte: 4000 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
