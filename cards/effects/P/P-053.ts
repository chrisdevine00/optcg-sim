import type { CardScript } from '../../src/dsl.ts';

/** P-053 Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_053: CardScript = {
  cardId: 'P-053',
  textHash: '1295c488cb2301',
  verified: {
    source: 'cards/overrides/P-053.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you have 3 or less cards in your hand, return up to 1 of your opponent's Characters with a cost of 3 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { cmp: [{ hand: 'you' }, '<=', 3] },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { cost: { lte: 3 } },
                    pick: { upTo: 1 },
                  },
                  to: { zone: 'hand' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the hand count is read when the effect resolves; an opponent Character only; "up to 1" may be left empty',
  ],
};
