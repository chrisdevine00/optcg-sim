import type { CardScript } from '../../src/dsl.ts';

/** OP05-040 Birdcage. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_040: CardScript = {
  cardId: 'OP05-040',
  textHash: '1f875a9fbd6d70',
  verified: {
    source: 'cards/overrides/OP05-040.json (official card list, read 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'cage',
      label:
        "If your Leader is [Donquixote Doflamingo], all Characters with a cost of 5 or less do not become active in your and your opponent's Refresh Phases",
      kind: 'permanent',
      conditions: [{ leader: { name: 'Donquixote Doflamingo' } }],
      apply: [
        {
          skipRefresh: {
            target: { from: 'characters', owner: 'any', filter: { cost: { lte: 5 } } },
          },
        },
      ],
    },
    {
      id: 'end',
      label:
        'If you have 10 DON!! cards on your field, K.O. all rested Characters with a cost of 5 or less. Then, trash this Stage',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'you' }, '>=', 10] },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'any',
                  filter: { all: [{ state: 'rested' }, { cost: { lte: 5 } }] },
                },
              },
            },
            { do: { move: { what: { from: 'stage', owner: 'you' }, to: { zone: 'trash' } } } },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R5): DON!! on your field is the cost area and given DON!!; "Then, trash this Stage" happens with 10 DON!! even when nothing was K.O.\'d; the permanent covers both players\' Characters, the cost read at each Refresh Phase (OP-05 wave G2)',
  ],
};
