import type { CardScript } from '../../src/dsl.ts';

/** ST10-015 Gum-Gum Giant Sumo Slap. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_015: CardScript = {
  cardId: 'ST10-015',
  textHash: '0a3a4289f12328',
  verified: {
    source: 'cards/overrides/ST10-015.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "Up to 1 of your Leader or Character cards gains +2000 power during this battle, and K.O. up to 1 of your opponent's Characters with 2000 power or less",
      kind: 'activate',
      when: 'counter',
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
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 2000,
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
};
