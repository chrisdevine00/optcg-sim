import type { CardScript } from '../../src/dsl.ts';

/** OP04-094 Trueno Bastardo. */
export const OP04_094: CardScript = {
  cardId: 'OP04-094',
  textHash: '0d9cc5cbac900b',
  verified: {
    source: 'cards/overrides/OP04-094.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "K.O. up to 1 of your opponent's Characters with a cost of 4 or less; with 15 or more cards in your trash, a cost of 6 or less instead",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: { cmp: [{ trash: 'you' }, '>=', 15] },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 6 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
          else: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 4 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "You may rest your Leader: K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'trigger',
      cost: [{ rest: { from: 'leader', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP04 Q54: the Event itself is in the trash and counts toward the 15'],
};
