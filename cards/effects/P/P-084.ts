import type { CardScript } from '../../src/dsl.ts';

/** P-084 Buggy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_084: CardScript = {
  cardId: 'P-084',
  textHash: '082ba03f133fd7',
  verified: { source: 'cards/overrides/P-084.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'no-attack',
      label: 'This Character cannot attack',
      kind: 'permanent',
      apply: [{ restrict: { target: { from: 'self', owner: 'you' }, what: 'cannotAttack' } }],
    },
    {
      id: 'lock',
      label: 'If your Leader is [Buggy], all Characters with a cost of 3 or 4 cannot attack',
      kind: 'permanent',
      conditions: [{ leader: { name: 'Buggy' } }],
      apply: [
        {
          restrict: {
            target: {
              from: 'characters',
              owner: 'any',
              filter: { all: [{ cost: { gte: 3 } }, { cost: { lte: 4 } }] },
            },
            what: 'cannotAttack',
          },
        },
      ],
    },
    {
      id: 'on-play',
      label:
        '[On Play] Play up to 1 {Cross Guild} Character with a cost of 6 or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { type: 'Cross Guild' }, { cost: { lte: 6 } }],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R3): "all Characters" is both players\' Characters (OP05-040 `owner: any`), current cost read continuously; the Leader condition is yours',
  ],
};
