import type { CardScript } from '../../src/dsl.ts';

/** OP04-076 Weakness...Is an Unforgivable Sin.. */
export const OP04_076: CardScript = {
  cardId: 'OP04-076',
  textHash: '08b97b647ab460',
  verified: {
    source: 'cards/overrides/OP04-076.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'DON!! -1: up to 1 of your Leader or Character cards gains +1000 power during this turn',
      kind: 'activate',
      when: 'counter',
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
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
