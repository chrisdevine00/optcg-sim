import type { CardScript } from '../../src/dsl.ts';

/** OP03-066 Paulie. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_066: CardScript = {
  cardId: 'OP03-066',
  textHash: '1a9f06af985eb7',
  verified: {
    source:
      'cards/overrides/OP03-066.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "(2): add up to 1 DON!! from your DON!! deck set as active; then with 8 or more DON!! on your field, K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ restDon: 2 }],
      effect: [
        { do: { addDon: [{ n: 1, state: 'active', upTo: true }] } },
        {
          if: { cmp: [{ donOnField: 'you' }, '>=', 8] },
          then: [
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
    },
  ],
};
