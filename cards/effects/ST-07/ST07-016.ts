import type { CardScript } from '../../src/dsl.ts';

/** ST07-016 Power Mochi. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST07_016: CardScript = {
  cardId: 'ST07-016',
  textHash: '08d76efe462bc6',
  verified: {
    source:
      'cards/overrides/ST07-016.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top or bottom; then up to 1 of your Leader or Character cards gains +2000 power during this battle",
      kind: 'activate',
      when: 'counter',
      effect: [
        { do: { lookAtLife: { owner: 'any', n: 1, place: 'topOrBottom' } } },
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "Draw 1 card, look at up to 1 card from the top of your or your opponent's Life cards and place it at the top or bottom",
      kind: 'trigger',
      effect: [
        { do: { draw: 1 } },
        { do: { lookAtLife: { owner: 'any', n: 1, place: 'topOrBottom' } } },
      ],
    },
  ],
  rulings: [
    'reading (as OP03-099, QA-OP03 Q41): the +2000 is gained whether or not a Life card was looked at ("Then" does not depend on the look)',
  ],
};
