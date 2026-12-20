import type { CardScript } from '../../src/dsl.ts';

/** ST03-010 Bartholomew Kuma. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_010: CardScript = {
  cardId: 'ST03-010',
  textHash: '0c9cd61ad76037',
  verified: {
    source: 'cards/overrides/ST03-010.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 3 cards from the top of your deck and place them at the top or bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [],
              rest: 'topOrBottomAnyOrder',
            },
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
    'QA-ST03 Q47: all 3 go to one end',
    'QA-ST03 Q48: works with 2 or fewer cards in the deck',
  ],
};
