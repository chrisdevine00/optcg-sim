import type { CardScript } from '../../src/dsl.ts';

/** OP04-003. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_003: CardScript = {
  cardId: 'OP04-003',
  textHash: '19d5658ca0b25e',
  verified: {
    source: 'cards/overrides/OP04-003.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-ko',
      label: "[On K.O.] K.O. up to 1 of your opponent's Characters with 5000 base power or less",
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { basePower: { lte: 5000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP04 Q2: base power is the printed power'],
};
