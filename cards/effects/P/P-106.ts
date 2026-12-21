import type { CardScript } from '../../src/dsl.ts';

/** P-106 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_106: CardScript = {
  cardId: 'P-106',
  textHash: '1b6d82e7eff650',
  verified: {
    source: 'cards/overrides/P-106.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label:
        'You may turn 1 card from the top of your Life cards face-up: set up to 1 of your {Egghead} Characters as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      cost: [{ turnLifeFaceUp: 1 }],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: { type: 'Egghead' },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Draw 1 card and K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'trigger',
      effect: [
        { do: { draw: 1 } },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 2 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO P-106: the cost cannot be paid when the top Life card is already face-up (`turnLifeFaceUp` needs a face-down card on top)',
    'reading: Luffy is {Egghead}, so he may set himself active; "up to 1" may be left empty after the cost was paid',
  ],
};
