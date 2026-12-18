import type { CardScript } from '../../src/dsl.ts';

/** OP08-021 Carrot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_021: CardScript = {
  cardId: 'OP08-021',
  textHash: '0233c69a5b74e0',
  verified: {
    source: 'cards/overrides/OP08-021.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: 'If you have a {Minks} Character, rest up to 1 opposing Character with cost 5 or less',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'you',
              filter: { type: 'Minks' },
              pick: { upTo: 1 },
            },
          },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 5 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: no colon, so an effect condition; Once Per Turn is spent even with no Minks Character',
  ],
};
