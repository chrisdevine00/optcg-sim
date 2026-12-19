import type { CardScript } from '../../src/dsl.ts';

/** OP02-024 Moby Dick. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_024: CardScript = {
  cardId: 'OP02-024',
  textHash: '06f258e82a5b6d',
  verified: {
    source: 'cards/overrides/OP02-024.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'boost',
      kind: 'permanent',
      label:
        '[Your Turn] With 1 or less Life, your [Edward.Newgate] and all your {Whitebeard Pirates} Characters gain +2000 power',
      conditions: [
        {
          yourTurn: true,
        },
        {
          cmp: [
            {
              life: 'you',
            },
            '<=',
            1,
          ],
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: ['leader', 'characters'],
              owner: 'you',
              filter: {
                any: [
                  {
                    name: 'Edward.Newgate',
                  },
                  {
                    all: [
                      {
                        category: ['Character'],
                      },
                      {
                        typeIncludes: 'Whitebeard Pirates',
                      },
                    ],
                  },
                ],
              },
            },
            amount: 2000,
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play this card',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q16: the Leader [Edward.Newgate] gains the power too; Q17: a Character [Edward.Newgate] that is also {Whitebeard Pirates} gets +2000 once, not +4000 (one filter, one effect)',
  ],
};
