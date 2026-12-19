import type { CardScript } from '../../src/dsl.ts';

/** OP04-116 Diable Jambe Joue Shot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_116: CardScript = {
  cardId: 'OP04-116',
  textHash: '138330f9ebb96b',
  verified: {
    source: 'cards/overrides/OP04-116.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        "Up to 1 of your Leader or Character cards gains +6000 power during this battle; then, with 4 or less total Life, K.O. up to 1 of your opponent's Characters with cost 2 or less",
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
              amount: 6000,
              duration: 'battle',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                life: 'both',
              },
              '<=',
              4,
            ],
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 2,
                    },
                  },
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Draw 1 card',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: [
    "ST29-017 form: 'Then, if' is its own condition; the boost may be declined and the K.O. still happens",
  ],
};
