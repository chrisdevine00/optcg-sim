import type { CardScript } from '../../src/dsl.ts';

/** OP03-090 Blueno. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_090: CardScript = {
  cardId: 'OP03-090',
  textHash: '09782de0d3ace6',
  verified: {
    source: 'cards/overrides/OP03-090.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'blocker',
      label: '[DON!! x1] This Character gains [Blocker]',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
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
    {
      id: 'on-ko',
      label:
        '[On K.O.] Play up to 1 Character card with a type including "CP" and a cost of 4 or less from your trash rested',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      typeIncludes: 'CP',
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
              rested: true,
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q36: a Character with a type including "CP" and a cost of 4 or less that was K.O.\'d at the same time as this card is already in the trash and may be played',
    'data fix (audit section 5): the stray bracket before "This Character gains" is removed; verified against the official list',
    'reading: [Blocker] is granted by [DON!! x1] only, it is not a printed keyword',
  ],
};
