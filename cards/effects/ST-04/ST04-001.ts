import type { CardScript } from '../../src/dsl.ts';

/** ST04-001 Kaido. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST04_001: CardScript = {
  cardId: 'ST04-001',
  textHash: '08003388294679',
  verified: {
    source: 'cards/overrides/ST04-001.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: "DON!! -7: trash up to 1 of your opponent's Life cards",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          donMinus: 7,
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'lifeTop',
                owner: 'opponent',
                pick: {
                  exactly: 1,
                },
              },
              to: {
                zone: 'trash',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (R3): the top Life card, face down, trashed not damaged (no [Trigger]), as ST20-005; with no Life nothing happens (Q55)',
  ],
};
