import type { CardScript } from '../../src/dsl.ts';

/** OP04-017. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_017: CardScript = {
  cardId: 'OP04-017',
  textHash: '049f46795ddcf9',
  verified: {
    source: 'cards/overrides/OP04-017.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] -2000 power to up to 1 opponent Leader or Character; then if your Leader is active, -1000 to up to 1 opponent Leader or Character',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          if: { leader: { state: 'active' } },
          then: [
            {
              do: {
                power: {
                  target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
                  amount: -1000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-OP04 Q10: the same card may take both (-3000 total)'],
};
