import type { CardScript } from '../../src/dsl.ts';

/** OP08-076 It's to Die For. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_076: CardScript = {
  cardId: 'OP08-076',
  textHash: '1a4196d9a0110f',
  verified: {
    source: 'cards/overrides/OP08-076.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Add up to 1 DON!! active; then if the opponent has a Character with 6000 power or more, add up to 1 more',
      kind: 'activate',
      when: 'main',
      effect: [
        { do: { addDon: [{ n: 1, state: 'active', upTo: true }] } },
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { gte: 6000 } },
              pick: { upTo: 1 },
            },
          },
          then: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! from your DON!! deck, active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
};
