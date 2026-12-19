import type { CardScript } from '../../src/dsl.ts';

/** EB01-030 Loguetown. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_030: CardScript = {
  cardId: 'EB01-030',
  textHash: '00558024450f72',
  verified: {
    source: 'cards/overrides/EB01-030.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: 'Place this Stage and 1 card from your hand at the bottom of your deck: draw 2 cards',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          move: {
            from: 'self',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
        {
          move: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            draw: 2,
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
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
    'reading (R10, M6b-Q73): "in any order" with two cards is the two costs in the order written, this Stage first, so the order is not asked',
  ],
};
