import type { CardScript } from '../../src/dsl.ts';

/** OP05-041 Sakazuki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_041: CardScript = {
  cardId: 'OP05-041',
  textHash: '0545f2b6fcd7ad',
  verified: {
    source: 'cards/overrides/OP05-041.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'draw',
      label: 'Once per turn, you may trash 1 card from your hand: draw 1 card',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label: "Give up to 1 of your opponent's Characters -1 cost during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
