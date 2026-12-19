import type { CardScript } from '../../src/dsl.ts';

/** OP04-005. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_005: CardScript = {
  cardId: 'OP04-005',
  textHash: '0d10154a50788a',
  verified: {
    source: 'cards/overrides/OP04-005.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'blocker',
      label:
        'If you have a [Kung Fu Jugon] other than this Character, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [
        {
          exists: {
            from: 'characters',
            owner: 'you',
            filter: { all: [{ name: 'Kung Fu Jugon' }, { isSelf: false }] },
          },
        },
      ],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Blocker' } }],
    },
  ],
};
