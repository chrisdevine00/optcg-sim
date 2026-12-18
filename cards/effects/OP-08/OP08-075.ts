import type { CardScript } from '../../src/dsl.ts';

/** OP08-075 Candy Maiden. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_075: CardScript = {
  cardId: 'OP08-075',
  textHash: '07b87375c34ab6',
  verified: {
    source: 'cards/overrides/OP08-075.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "DON!! −1: rest up to 1 of your opponent's Characters with cost 2 or less; then turn all of your Life cards face-down",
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
            rest: {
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
        {
          do: {
            turnLifeFaceDown: 'all',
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
  rulings: [
    'as EB03-051: "Then, turn all" is not conditional on a Character being rested; the Life turn is not part of the optional pick',
  ],
};
