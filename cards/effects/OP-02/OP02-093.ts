import type { CardScript } from '../../src/dsl.ts';

/** OP02-093 Smoker. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_093: CardScript = {
  cardId: 'OP02-093',
  textHash: '056d0c83449c63',
  verified: {
    source: 'cards/overrides/OP02-093.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[DON!! x1] Give up to 1 of your opponent's Characters -1 cost during this turn; then, if there is a Character with a cost of 0, this Leader gains +1000 power",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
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
        {
          if: { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
          then: [
            {
              do: {
                power: {
                  target: { from: 'self', owner: 'you' },
                  amount: 1000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q71, Q72: any Character with a cost of 0 counts (not only the one just reduced); +1000 once however many',
    "reading (R6): either player's Characters, yours included (EB03-046), read as the effect resolves",
  ],
};
