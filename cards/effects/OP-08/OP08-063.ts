import type { CardScript } from '../../src/dsl.ts';

/** OP08-063 Charlotte Katakuri. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_063: CardScript = {
  cardId: 'OP08-063',
  textHash: '0cdc9651c6231d',
  verified: {
    source: 'cards/overrides/OP08-063.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may turn 1 Life card face-down: add up to 1 DON!! from your DON!! deck and set it as active',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          turnLifeFaceDown: 1,
        },
      ],
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'active',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP08 Q17: the cost needs the top Life card to be face-up; with it face-down (or no Life) the cost cannot be paid',
  ],
};
