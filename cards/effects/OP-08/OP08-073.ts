import type { CardScript } from '../../src/dsl.ts';

/** OP08-073 Viscount Hiyoko. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_073: CardScript = {
  cardId: 'OP08-073',
  textHash: '0578c1244e174e',
  verified: {
    source: 'cards/overrides/OP08-073.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        "[Opponent's Turn] [On K.O.] DON!! −1: play up to 1 [Count Niwatori] with cost 6 or less from your deck; then shuffle your deck",
      kind: 'auto',
      when: ['onKO'],
      conditions: [
        {
          opponentsTurn: true,
        },
      ],
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'deck',
                owner: 'you',
                filter: {
                  all: [
                    {
                      name: 'Count Niwatori',
                    },
                    {
                      cost: {
                        lte: 6,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
        {
          do: {
            shuffleDeck: 'you',
          },
        },
      ],
    },
  ],
  rulings: ['as OP08-071'],
};
