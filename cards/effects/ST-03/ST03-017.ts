import type { CardScript } from '../../src/dsl.ts';

/** ST03-017 Love-Love Mellow. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_017: CardScript = {
  cardId: 'ST03-017',
  textHash: '0153cb9b1d6d4f',
  verified: {
    source: 'cards/overrides/ST03-017.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +4000 power during this battle; then draw 1 card if you have 3 or less cards in your hand',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                count: {
                  from: 'hand',
                  owner: 'you',
                },
              },
              '<=',
              3,
            ],
          },
          then: [
            {
              do: {
                draw: 1,
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-ST03 Q54: the Event itself is in the trash, so 4 cards in hand plus it still draws',
    'reading: the draw is not tied to the +4000 being given (no "if you do")',
  ],
};
