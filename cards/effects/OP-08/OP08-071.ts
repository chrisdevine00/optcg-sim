import type { CardScript } from '../../src/dsl.ts';

/** OP08-071 Count Niwatori. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_071: CardScript = {
  cardId: 'OP08-071',
  textHash: '1bde59bc2eb7b1',
  verified: {
    source: 'cards/overrides/OP08-071.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        "[Opponent's Turn] [On K.O.] DON!! −1: play up to 1 [Baron Tamago] with cost 4 or less from your deck; then shuffle your deck",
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
                      name: 'Baron Tamago',
                    },
                    {
                      cost: {
                        lte: 4,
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
  rulings: [
    'as OP18-117: the deck is searched (shown to you alone) and shuffled whether or not a card is found',
  ],
};
