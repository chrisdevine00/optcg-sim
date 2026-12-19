import type { CardScript } from '../../src/dsl.ts';

/** ST10-005 Jinbe. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_005: CardScript = {
  cardId: 'ST10-005',
  textHash: '058db6a745dad1',
  verified: {
    source: 'cards/overrides/ST10-005.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] Give up to 1 of your opponent's Characters -2000 power this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
