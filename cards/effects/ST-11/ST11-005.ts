import type { CardScript } from '../../src/dsl.ts';

/** ST11-005 I'm invincible. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST11_005: CardScript = {
  cardId: 'ST11-005',
  textHash: '0ec841b039c6a9',
  verified: {
    source: 'cards/overrides/ST11-005.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: 'Set up to 1 of your [Uta] Leader as active',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            setActive: {
              from: 'leader',
              owner: 'you',
              filter: {
                name: 'Uta',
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
      label: 'Up to 1 of your Leader or Character cards gains +1000 power this turn',
      kind: 'trigger',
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
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
