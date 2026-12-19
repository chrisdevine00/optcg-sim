import type { CardScript } from '../../src/dsl.ts';

/** OP04-068 Yokozuna. */
export const OP04_068: CardScript = {
  cardId: 'OP04-068',
  textHash: '1f56d2985236c1',
  verified: {
    source: 'cards/overrides/OP04-068.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'attack',
      label:
        "DON!! \u22121: return up to 1 of your opponent's Characters with a cost of 2 or less to the owner's hand",
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 2 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
};
