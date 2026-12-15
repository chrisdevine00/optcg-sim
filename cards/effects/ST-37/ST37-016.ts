import type { CardScript } from '../../src/dsl.ts';

/** ST37-016 You Still Don't Get It!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_016: CardScript = {
  cardId: 'ST37-016',
  textHash: '0a3df9c1881bcc',
  verified: {
    source: 'cards/overrides/ST37-016.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your Leader has the {Alabasta} type, K.O. up to 1 of your opponent's Characters with 3000 base power or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            leader: {
              type: 'Alabasta',
            },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    basePower: {
                      lte: 3000,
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
    },
    {
      id: 'counter',
      label: 'Your Leader gains +3000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'you',
              },
              amount: 3000,
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
};
