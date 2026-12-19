import type { CardScript } from '../../src/dsl.ts';

/** OP01-032 Ashura Doji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_032: CardScript = {
  cardId: 'OP01-032',
  textHash: '027a50867208c1',
  verified: {
    source: 'cards/overrides/OP01-032.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'boost',
      label:
        '[DON!! x1] If your opponent has 2 or more rested Characters, this Character gains +2000 power',
      kind: 'permanent',
      conditions: [
        { donGiven: 1 },
        {
          cmp: [
            { count: { from: 'characters', owner: 'opponent', filter: { state: 'rested' } } },
            '>=',
            2,
          ],
        },
      ],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 2000 } }],
    },
  ],
  rulings: [
    'reading: opponent Characters only (not their Leader); applies on both turns while the DON!! and the 2 rested Characters are there',
  ],
};
