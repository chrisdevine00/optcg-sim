import type { CardScript } from '../../src/dsl.ts';

/** OP05-063 O-Robi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_063: CardScript = {
  cardId: 'OP05-063',
  textHash: '1fc24da6d606b0',
  verified: {
    source: 'cards/overrides/OP05-063.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you have 8 or more DON!!, K.O. up to 1 of your opponent's Characters with cost 3 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'you' }, '>=', 8] },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 3 } },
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
