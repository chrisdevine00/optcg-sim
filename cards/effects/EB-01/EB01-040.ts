import type { CardScript } from '../../src/dsl.ts';

/** EB01-040 Kyros. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_040: CardScript = {
  cardId: 'EB01-040',
  textHash: '0003b4569a9c3f',
  verified: {
    source: 'cards/overrides/EB01-040.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Turn 1 Life card face-up: K.O. up to 1 of your opponent's Characters with a cost of 0",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          turnLifeFaceUp: 1,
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
                  eq: 0,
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
  rulings: [
    'QA-EB01 Q15: the cost needs a face-down top Life card; with the top card already face-up it cannot be paid',
  ],
};
