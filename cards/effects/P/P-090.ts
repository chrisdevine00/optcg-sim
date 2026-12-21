import type { CardScript } from '../../src/dsl.ts';

/** P-090 Charlotte Smoothie. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_090: CardScript = {
  cardId: 'P-090',
  textHash: '163f4373c40694',
  verified: {
    source: 'cards/overrides/P-090.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        "[Opponent's Turn] [On K.O.] DON!! −1: play up to 1 {Big Mom Pirates} Character from your hand with a cost at most the number of DON!! on your opponent's field, other than [Charlotte Smoothie]",
      kind: 'auto',
      when: ['onKO'],
      conditions: [{ opponentsTurn: true }],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'Big Mom Pirates' },
                    { not: { name: 'Charlotte Smoothie' } },
                    { cost: { lte: { donOnField: 'opponent' } } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (R5): "other than [Charlotte Smoothie]" names the card played; the DON!! count is the opponent\'s whole field (cost area and given, as OP08-098), read when the card is chosen; the pick is on public facts, so it is asked at max 0 with no candidate in hand',
  ],
};
