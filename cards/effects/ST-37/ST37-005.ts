import type { CardScript } from '../../src/dsl.ts';

/** ST37-005 Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_005: CardScript = {
  cardId: 'ST37-005',
  textHash: '0c7bf211ade0e2',
  verified: {
    source: 'cards/overrides/ST37-005.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may trash this Character: if your Leader has the {Alabasta} type, give up to 1 of your opponent's Characters -2000 power during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trashSelf: true,
        },
      ],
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
                power: {
                  target: {
                    from: 'characters',
                    owner: 'opponent',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: -2000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
