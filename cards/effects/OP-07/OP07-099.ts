import type { CardScript } from '../../src/dsl.ts';

/**
 * OP07-099 Usopp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). The card's
 * only text is its [Trigger]; "until the end of your next turn" is the OP-07 wave G1 duration (at
 * damage, on the opponent's turn, it lasts through the controller's next turn, QA-OP07 Q5).
 */
export const OP07_099: CardScript = {
  cardId: 'OP07-099',
  textHash: '06e57d65f349f1',
  verified: {
    source: 'cards/overrides/OP07-099.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label:
        'Up to 1 of your {Egghead} Leader or Characters gets +2000 power until the end of your next turn',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { type: 'Egghead' },
                pick: { upTo: 1 },
              },
              amount: 2000,
              duration: 'untilEndOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
};
