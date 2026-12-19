import type { CardScript } from '../../src/dsl.ts';

/** OP04-059 Iceburg. */
export const OP04_059: CardScript = {
  cardId: 'OP04-059',
  textHash: '186cd09cd1a3bc',
  verified: {
    source: 'cards/overrides/OP04-059.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label:
        'DON!! \u22121: if your Leader has the {Water Seven} type, this Character gains [Blocker] during this turn',
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          if: { leader: { type: 'Water Seven' } },
          then: [
            {
              do: {
                grant: {
                  target: { from: 'self', owner: 'you' },
                  keyword: 'Blocker',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the colon, so the DON!! is returned even with another Leader and nothing is granted; not once per turn',
  ],
};
