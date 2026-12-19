import type { CardScript } from '../../src/dsl.ts';

/** EB01-011 Mini-Merry. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_011: CardScript = {
  cardId: 'EB01-011',
  textHash: '12d11fc00802aa',
  verified: {
    source: 'cards/overrides/EB01-011.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'draw',
      label:
        'You may rest this card and place 1 of your Characters with 1000 base power at the bottom of your deck: draw 1 card',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: {
              basePower: {
                eq: 1000,
              },
            },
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
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: ['QA-EB01 EB01-011: base power counts, given DON!! do not matter'],
};
