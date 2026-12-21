import type { CardScript } from '../../src/dsl.ts';

/** P-113 Jewelry Bonney. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_113: CardScript = {
  cardId: 'P-113',
  textHash: '09c13738b83bde',
  verified: {
    source: 'cards/overrides/P-113.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'opp-turn',
      label: "[DON!! x2] [Opponent's Turn] This Character gains [Blocker] and +2000 power",
      kind: 'permanent',
      conditions: [{ donGiven: 2 }, { opponentsTurn: true }],
      apply: [
        { grant: { target: { from: 'self', owner: 'you' }, keyword: 'Blocker' } },
        { power: { target: { from: 'self', owner: 'you' }, amount: 2000 } },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: [Blocker] is gained, not printed, so keywords stays empty; [DON!! x2] means 2 or more given DON!!',
  ],
};
