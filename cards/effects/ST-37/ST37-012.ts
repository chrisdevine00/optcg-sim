import type { CardScript } from '../../src/dsl.ts';

/** ST37-012 Chaka & Pell. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_012: CardScript = {
  cardId: 'ST37-012',
  textHash: '0a738f431cc0fc',
  verified: {
    source: 'cards/overrides/ST37-012.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'opp-attack',
      label:
        'You may trash 1 card from your hand: if your Leader has the {Alabasta} type, make this Character the new target of the attack',
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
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
                redirectAttack: {
                  to: {
                    from: 'characters',
                    owner: 'you',
                    filter: {
                      isSelf: true,
                    },
                    pick: {
                      exactly: 1,
                    },
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (D3, as ST36-005): this Character may be active or rested; it is not a [Blocker] activation, and a [Blocker] may still be used against the new target',
  ],
};
