import type { CardScript } from '../../src/dsl.ts';

/** OP04-074 Colors Trap. */
export const OP04_074: CardScript = {
  cardId: 'OP04-074',
  textHash: '18c581deae619b',
  verified: {
    source: 'cards/overrides/OP04-074.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "DON!! -1: up to 1 of your Leader or Character cards gains +1000 power during this battle; then rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'activate',
      when: 'counter',
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! card from your DON!! deck and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
};
