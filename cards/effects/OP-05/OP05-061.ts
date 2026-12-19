import type { CardScript } from '../../src/dsl.ts';

/** OP05-061 Uso-Hachi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_061: CardScript = {
  cardId: 'OP05-061',
  textHash: '1575977b0be468',
  verified: {
    source: 'cards/overrides/OP05-061.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] If you have 8 or more DON!!, rest up to 1 of your opponent's Characters with cost 4 or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          if: { cmp: [{ donOnField: 'you' }, '>=', 8] },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 4 } },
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
