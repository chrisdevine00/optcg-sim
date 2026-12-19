import type { CardScript } from '../../src/dsl.ts';

/** EB01-021 Hannyabal. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_021: CardScript = {
  cardId: 'EB01-021',
  textHash: '0bac5c98e9092c',
  verified: {
    source: 'cards/overrides/EB01-021.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-turn',
      label:
        '[End of Your Turn] You may return 1 of your {Impel Down} Characters with cost 2 or more to your hand: add up to 1 DON!! from your DON!! deck, active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      cost: [
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: {
              all: [
                {
                  type: 'Impel Down',
                },
                {
                  cost: {
                    gte: 2,
                  },
                },
              ],
            },
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'hand',
          },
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
  rulings: ['QA-EB01 EB01-021: the cost can be paid with an empty DON!! deck'],
};
