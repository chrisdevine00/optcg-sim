import type { CardScript } from '../../src/dsl.ts';

/** ST13-001 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_001: CardScript = {
  cardId: 'ST13-001',
  textHash: '061123f3bff975',
  verified: {
    source: 'cards/overrides/ST13-001.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '[DON!! x1] [Once Per Turn] You may add 1 of your Characters with a cost of 3 or more and 7000 power or more to the top of your Life cards face-up: up to 1 of your Characters gains +2000 power until the start of your next turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      cost: [
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: { all: [{ cost: { gte: 3 } }, { power: { gte: 7000 } }] },
            pick: { exactly: 1 },
          },
          to: { zone: 'life', position: 'top', faceUp: true },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST13 Q1: the power condition reads current power (a base 6000 Character raised to 7000 by DON!! or an effect qualifies)',
    'reading (R8): a cost, so the Character leaves the field with the cause cost (its given DON!! go to the cost area rested); the activation is the choice (no costOptional); the +2000 may go to any of your Characters and may be left unchosen; the Character placed is already in Life, so it cannot receive the power',
  ],
};
