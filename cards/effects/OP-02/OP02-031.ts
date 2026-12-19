import type { CardScript } from '../../src/dsl.ts';

/** OP02-031 Kouzuki Toki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_031: CardScript = {
  cardId: 'OP02-031',
  textHash: '053eb6ea7ffc07',
  verified: {
    source: 'cards/overrides/OP02-031.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      kind: 'permanent',
      label: 'If you have a [Kouzuki Oden] Character, this Character gains [Blocker]',
      conditions: [
        {
          exists: {
            from: 'characters',
            owner: 'you',
            filter: {
              name: 'Kouzuki Oden',
            },
          },
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Blocker',
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP02 Q30: OP02-042 Yamato, treated as [Kouzuki Oden], counts (alsoNamed)'],
};
