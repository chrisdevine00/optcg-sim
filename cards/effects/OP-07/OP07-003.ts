import type { CardScript } from '../../src/dsl.ts';

/** OP07-003 Outlook III. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_003: CardScript = {
  cardId: 'OP07-003',
  textHash: '11812367c6bec6',
  verified: {
    source: 'cards/overrides/OP07-003.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may trash this Character: give up to 2 of your opponent's Characters -2000 power during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trashSelf: true,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 2,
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
  rulings: [
    'Reading: "You may trash this Character:" on an [Activate: Main] is a plain `trashSelf` cost (activating is the choice); "up to 2" picks 0, 1 or 2 different opposing Characters',
  ],
};
