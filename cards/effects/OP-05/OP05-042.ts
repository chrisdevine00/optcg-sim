import type { CardScript } from '../../src/dsl.ts';

/** OP05-042 Issho. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_042: CardScript = {
  cardId: 'OP05-042',
  textHash: '1ed2f5695c321f',
  verified: {
    source: 'cards/overrides/OP05-042.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Up to 1 of your opponent's Characters with a cost of 7 or less cannot attack until the start of your next turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 7,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              what: 'cannotAttack',
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
};
