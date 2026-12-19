import type { CardScript } from '../../src/dsl.ts';

/** OP04-080 Gyats. */
export const OP04_080: CardScript = {
  cardId: 'OP04-080',
  textHash: '1a033d131ff3ae',
  verified: {
    source: 'cards/overrides/OP04-080.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Up to 1 of your {Dressrosa} Characters can also attack active Characters during this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            canAttackActive: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: { type: 'Dressrosa' },
                pick: { upTo: 1 },
              },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
