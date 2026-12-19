import type { CardScript } from '../../src/dsl.ts';

/** OP05-084 Saint Charlos. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_084: CardScript = {
  cardId: 'OP05-084',
  textHash: '04f3f88171e6cc',
  verified: {
    source: 'cards/overrides/OP05-084.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'cost-down',
      label:
        "[Your Turn] If the only Characters on your field are {Celestial Dragons} Characters, give all of your opponent's Characters -4 cost",
      kind: 'permanent',
      conditions: [
        { yourTurn: true },
        {
          none: {
            from: 'characters',
            owner: 'you',
            filter: { not: { type: 'Celestial Dragons' } },
          },
        },
      ],
      apply: [{ cost: { target: { from: 'characters', owner: 'opponent' }, amount: -4 } }],
    },
  ],
  rulings: [
    "QA-OP05 Q30: the reduction is lost as soon as a non-{Celestial Dragons} Character is on your field, so that Character's [On Play] sees the real costs",
    'Reading R17: Saint Charlos is one of the Characters, so the condition holds with him alone; the Leader does not matter',
  ],
};
