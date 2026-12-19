import type { CardScript } from '../../src/dsl.ts';

/**
 * OP07-018 KEEP OUT. Scripted from the verified text in cards/data (effect-dsl.md E-D1). "Until the
 * end of your next turn" is the OP-07 wave G1 duration: used on the opponent's turn (a [Counter],
 * or the [Trigger] at damage) it lasts through the controller's next turn (QA-OP07 Q5).
 */
export const OP07_018: CardScript = {
  cardId: 'OP07-018',
  textHash: '1ec143e3c0f376',
  verified: {
    source: 'cards/overrides/OP07-018.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your {Revolutionary Army} Characters gets +2000 power until the end of your next turn',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: { type: 'Revolutionary Army' },
                pick: { upTo: 1 },
              },
              amount: 2000,
              duration: 'untilEndOfYourNextTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Counter] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'counter', of: 'self' } } }],
    },
  ],
};
