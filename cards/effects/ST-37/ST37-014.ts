import type { CardScript } from '../../src/dsl.ts';

/** ST37-014 Eyelashes. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_014: CardScript = {
  cardId: 'ST37-014',
  textHash: '19da241be0914d',
  verified: {
    source: 'cards/overrides/ST37-014.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'If you only have {Alabasta} Characters, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [
        {
          all: [
            {
              exists: {
                from: 'characters',
                owner: 'you',
              },
            },
            {
              none: {
                from: 'characters',
                owner: 'you',
                filter: {
                  not: {
                    type: 'Alabasta',
                  },
                },
              },
            },
          ],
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
  rulings: ['QA-ST37 ST37-014: it counts itself, so alone on the field it has [Blocker]'],
};
