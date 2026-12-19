import type { CardScript } from '../../src/dsl.ts';

/** OP07-043 Salome. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_043: CardScript = {
  cardId: 'OP07-043',
  textHash: '0bfbb9f7f055f9',
  verified: {
    source: 'cards/overrides/OP07-043.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Your turn: up to 1 of your [Boa Hancock] cards gains +2000 power during this turn',
      conditions: [
        {
          yourTurn: true,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: {
                  name: 'Boa Hancock',
                },
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q16: [Your Turn] qualifies the [On Play] (one ability); [Boa Hancock] may be the Leader or a Character, chosen by name',
  ],
};
