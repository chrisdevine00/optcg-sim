import type { CardScript } from '../../src/dsl.ts';

/** P-078 Adio. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_078: CardScript = {
  cardId: 'P-078',
  textHash: '0c6df16eaf9664',
  verified: { source: 'cards/overrides/P-078.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'boost',
      label: 'If you have 2 or more rested {ODYSSEY} Characters, this Character gains +1000 power',
      kind: 'permanent',
      conditions: [
        {
          cmp: [
            {
              count: {
                from: 'characters',
                owner: 'you',
                filter: { all: [{ type: 'ODYSSEY' }, { state: 'rested' }] },
              },
            },
            '>=',
            2,
          ],
        },
      ],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 1000 } }],
    },
  ],
  rulings: ['reading: as OP10-038, this Character counts itself when rested'],
};
