import type { CardScript } from '../../src/dsl.ts';

/** OP04-070 Mr.3(Galdino). */
export const OP04_070: CardScript = {
  cardId: 'OP04-070',
  textHash: '1c9aba70692280',
  verified: {
    source: 'cards/overrides/OP04-070.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'shrink',
      label:
        "[Once Per Turn] DON!! \u22121: give up to 1 of your opponent's Characters \u22121000 power during this turn",
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
