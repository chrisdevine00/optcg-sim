import type { CardScript } from '../../src/dsl.ts';

/** OP02-002 Monkey.D.Garp (Leader). Scripted from the verified text in cards/data (OP-02 wave G1). */
export const OP02_002: CardScript = {
  cardId: 'OP02-002',
  textHash: '06e44c6abc7f1b',
  verified: {
    source:
      'cards/overrides/OP02-002.json (official OP-02 card list, series 569102, Errata Card text, read 2026-12-19)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'don-given',
      label:
        "When this Leader or any of your Characters is given a DON!! card, give up to 1 of your opponent's Characters with a cost of 7 or less -1 cost during this turn",
      kind: 'auto',
      when: [{ event: 'donGiven', to: { from: ['leader', 'characters'], owner: 'you' } }],
      conditions: [{ yourTurn: true }],
      effect: [
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 7 } },
                pick: { upTo: 1 },
              },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q2: the cost of 7 or less is the current cost (a cost-8 Character reduced to 7 can be chosen)',
    'QA-OP02 Q3: 2 DON!! given at once (ST01-011 Brook) fire it twice, -2 in all',
    'reading (audit R2): any DON!! given to your Leader or Characters counts, the Main Phase attach, an effect or cost, and a DON!! moved from another of your cards; [Your Turn] only (OP-02 wave G1)',
  ],
};
