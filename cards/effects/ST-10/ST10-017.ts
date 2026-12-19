import type { CardScript } from '../../src/dsl.ts';

/** ST10-017 Punk Vise. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_017: CardScript = {
  cardId: 'ST10-017',
  textHash: '016bbd77d51880',
  verified: {
    source: 'cards/overrides/ST10-017.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Rest up to 1 of your opponent's Characters with cost 2 or less, and add up to 1 DON!! and rest it",
      kind: 'activate',
      when: 'main',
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
            addDon: [
              {
                n: 1,
                state: 'rested',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! and set it as active',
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
