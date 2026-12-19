import type { CardScript } from '../../src/dsl.ts';

/** OP05-068 Chopa-Emon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_068: CardScript = {
  cardId: 'OP05-068',
  textHash: '187d7a84417934',
  verified: {
    source: 'cards/overrides/OP05-068.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If you have 8 or more DON!!, set up to 1 of your purple {Straw Hat Crew} Characters with 6000 power or less as active',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'you' }, '>=', 8] },
          then: [
            {
              do: {
                setActive: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    all: [
                      { color: 'Purple' },
                      { type: 'Straw Hat Crew' },
                      { power: { lte: 6000 } },
                    ],
                  },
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
