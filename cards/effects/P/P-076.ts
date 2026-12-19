import type { CardScript } from '../../src/dsl.ts';

/** P-076 Sakazuki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_076: CardScript = {
  cardId: 'P-076',
  textHash: '1a127ed11c8de4',
  verified: {
    source: 'cards/overrides/P-076.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "[Activate: Main] [Once Per Turn] You may trash 1 {Navy} type card from your hand: give up to 1 of your opponent's Characters -1 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { type: 'Navy' },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the cost needs a {Navy} type card in hand (exact type); the -1 cost lasts the turn on an opponent Character chosen up to 1; a cost below 0 reads as 0',
  ],
};
