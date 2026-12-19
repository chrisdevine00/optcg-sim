import type { CardScript } from '../../src/dsl.ts';

/** OP03-049 Patty. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_049: CardScript = {
  cardId: 'OP03-049',
  textHash: '0a8904e93cc2f8',
  verified: {
    source:
      'cards/overrides/OP03-049.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you have 20 or less cards in your deck, return up to 1 Character with a cost of 3 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { cmp: [{ deck: 'you' }, '<=', 20] },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'any',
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
};
