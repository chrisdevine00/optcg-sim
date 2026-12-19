import type { CardScript } from '../../src/dsl.ts';

/** OP04-072 Mr.5(Gem). */
export const OP04_072: CardScript = {
  cardId: 'OP04-072',
  textHash: '14ffae5f2edf4c',
  verified: {
    source: 'cards/overrides/OP04-072.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label:
        "Once per turn, DON!! -2 and rest this Character: K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [{ donMinus: 2 }, { restSelf: true }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
