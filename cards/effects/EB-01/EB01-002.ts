import type { CardScript } from '../../src/dsl.ts';

/** EB01-002 Izo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_002: CardScript = {
  cardId: 'EB01-002',
  textHash: '1874ad7e4ed098',
  verified: {
    source: 'cards/overrides/EB01-002.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Give up to 1 rested DON!! to your Leader or 1 of your Characters',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  exactly: 1,
                },
              },
            },
          },
        },
      ],
    },
    {
      id: 'opp-attack',
      label:
        '[Once Per Turn] You may trash 1 card from your hand: if your Leader is Land of Wano or Whitebeard Pirates, give up to 1 opposing Leader or Character -2000 power',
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
              any: [
                {
                  type: 'Land of Wano',
                },
                {
                  type: 'Whitebeard Pirates',
                },
              ],
            },
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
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
