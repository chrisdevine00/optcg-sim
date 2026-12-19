import type { CardScript } from '../../src/dsl.ts';

/** OP04-101 Carmel. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_101: CardScript = {
  cardId: 'OP04-101',
  textHash: '0c7d1009177214',
  verified: {
    source: 'cards/overrides/OP04-101.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Your turn: draw 1 card',
      conditions: [
        {
          yourTurn: true,
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Play this card; then K.O. up to 1 of your opponent's Characters with cost 2 or less",
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "OP07-043 form: [Your Turn] qualifies the [On Play]; the Trigger K.O. follows the play (Then, no 'if you do')",
  ],
};
