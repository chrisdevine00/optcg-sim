import type { CardScript } from '../../src/dsl.ts';

/** OP04-063 Franky. */
export const OP04_063: CardScript = {
  cardId: 'OP04-063',
  textHash: '0b3c55b056a75d',
  verified: {
    source: 'cards/overrides/OP04-063.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'boost',
      label:
        '[Once Per Turn] DON!! \u22121: if your Leader has the {Water Seven} type, up to 1 of your Leader or Character cards gains +1000 power during this battle',
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [{ donMinus: 1 }],
      effect: [
        {
          if: { leader: { type: 'Water Seven' } },
          then: [
            {
              do: {
                power: {
                  target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
                  amount: 1000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the colon, so the DON!! is returned (and Once Per Turn used) even with another Leader (as OP12-069)',
  ],
};
