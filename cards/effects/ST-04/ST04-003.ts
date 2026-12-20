import type { CardScript } from '../../src/dsl.ts';

/** ST04-003 Kaido. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST04_003: CardScript = {
  cardId: 'ST04-003',
  textHash: '1a20a8cb55620f',
  verified: {
    source: 'cards/overrides/ST04-003.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "DON!! -5: K.O. up to 1 of your opponent's Characters with a cost of 6 or less; this Character gains [Rush] during this turn",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 5,
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 6,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
        {
          do: {
            grant: {
              target: {
                from: 'self',
                owner: 'you',
              },
              keyword: 'Rush',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ["QA-ST04 Q57: [Rush] is gained even if no Character was K.O.'d"],
};
