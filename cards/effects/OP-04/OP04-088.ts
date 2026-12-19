import type { CardScript } from '../../src/dsl.ts';

/** OP04-088 Hajrudin. */
export const OP04_088: CardScript = {
  cardId: 'OP04-088',
  textHash: '02d011955719e5',
  verified: {
    source: 'cards/overrides/OP04-088.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may rest your Leader: give up to 1 of your opponent's Characters -4 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ rest: { from: 'leader', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -4,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
