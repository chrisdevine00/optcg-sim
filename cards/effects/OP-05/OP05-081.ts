import type { CardScript } from '../../src/dsl.ts';

/** OP05-081 One-Legged Toy Soldier. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_081: CardScript = {
  cardId: 'OP05-081',
  textHash: '06984aad0a8ae3',
  verified: {
    source: 'cards/overrides/OP05-081.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may trash this Character: give up to 1 of your opponent's Characters -3 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trashSelf: true }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -3,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
