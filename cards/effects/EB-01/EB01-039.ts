import type { CardScript } from '../../src/dsl.ts';

/** EB01-039 Conquerer of Three Worlds Ragnaraku. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_039: CardScript = {
  cardId: 'EB01-039',
  textHash: '0b6563b6d29659',
  verified: {
    source: 'cards/overrides/EB01-039.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 8 or less",
      kind: 'activate',
      when: 'main',
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 8,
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
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! from your DON!! deck and set it as active',
      kind: 'trigger',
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
};
