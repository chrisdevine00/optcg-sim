import type { CardScript } from '../../src/dsl.ts';

/** OP08-032 Milky. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_032: CardScript = {
  cardId: 'OP08-032',
  textHash: '18f63910cbc129',
  verified: {
    source: 'cards/overrides/OP08-032.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest this Character: if your Leader has the {Minks} type, set up to 1 of your DON!! as active',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Minks',
            },
          },
          then: [
            {
              do: {
                setActive: {
                  from: 'donCostArea',
                  owner: 'you',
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
  ],
};
