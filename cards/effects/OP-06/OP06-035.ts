import type { CardScript } from '../../src/dsl.ts';

/** OP06-035 Hody Jones. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_035: CardScript = {
  cardId: 'OP06-035',
  textHash: '17b1b1d4b3be64',
  verified: {
    source: 'cards/overrides/OP06-035.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'on-play',
      label:
        "Rest up to a total of 2 of your opponent's Characters or DON!! cards; then add 1 Life card to your hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            rest: { from: ['characters', 'donCostArea'], owner: 'opponent', pick: { upTo: 2 } },
          },
        },
        {
          do: {
            move: {
              what: { from: 'lifeTop', owner: 'you', pick: { exactly: 1 } },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP06 Q15: the Life card is added also when nothing was rested; "a total of 2" is one pick over the opponent\'s Characters and DON!! cards (OP09-036 shape)',
  ],
};
