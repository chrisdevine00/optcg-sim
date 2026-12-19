import type { CardScript } from '../../src/dsl.ts';

/** OP07-014 Moda. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_014: CardScript = {
  cardId: 'OP07-014',
  textHash: '1b6189a6916bcc',
  verified: {
    source: 'cards/overrides/OP07-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Your turn: up to 1 of your [Portgas.D.Ace] cards gains +2000 power during this turn',
      kind: 'auto',
      when: ['onPlay'],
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
                  name: 'Portgas.D.Ace',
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
    'QA-OP07 Q6: [Your Turn][On Play] is one ability; "cards" is a Leader or a Character named [Portgas.D.Ace] (the Leader counts)',
  ],
};
