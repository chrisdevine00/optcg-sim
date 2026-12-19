import type { CardScript } from '../../src/dsl.ts';

/** OP03-099 Charlotte Katakuri. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_099: CardScript = {
  cardId: 'OP03-099',
  textHash: '1990b79eee0284',
  verified: {
    source:
      'cards/overrides/OP03-099.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top or bottom; this Leader gains +1000 power during this battle",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        { do: { lookAtLife: { owner: 'any', n: 1, place: 'topOrBottom' } } },
        {
          do: {
            power: {
              target: { from: 'leader', owner: 'you' },
              amount: 1000,
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q41: the +1000 is gained even when the looked-at card is face-up and when there is no Life card to look at (the "Then" does not depend on the look); Q42: a face-up card stays face-up when placed',
  ],
};
