import type { CardScript } from '../../src/dsl.ts';

/** OP05-003 Inazuma. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_003: CardScript = {
  cardId: 'OP05-003',
  textHash: '1d9c8f0c32c145',
  verified: {
    source: 'cards/overrides/OP05-003.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rush',
      label:
        'If you have a Character with 7000 power or more other than this Character, this Character gains [Rush]',
      kind: 'permanent',
      conditions: [
        {
          exists: {
            from: 'characters',
            owner: 'you',
            filter: { all: [{ power: { gte: 7000 } }, { isSelf: false }] },
          },
        },
      ],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
    },
  ],
  rulings: [
    'Reading (QA-OP05 Q4 to Q6): the condition is read continuously, so [Rush] is held while a 7000-power Character exists and lost when none does; an attack already declared proceeds',
  ],
};
