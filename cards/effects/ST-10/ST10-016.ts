import type { CardScript } from '../../src/dsl.ts';

/** ST10-016 Gum-Gum Kong Gatling. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_016: CardScript = {
  cardId: 'ST10-016',
  textHash: '09fbcb1302237d',
  verified: {
    source: 'cards/overrides/ST10-016.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "K.O. up to 1 of your opponent's Characters with 7000 power or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 7000,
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
      label: 'Up to 1 of your Leader gains +1000 power until the end of your next turn',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 1000,
              duration: 'untilEndOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST10 Q13: the [Trigger] power lasts until your next turn has concluded'],
};
