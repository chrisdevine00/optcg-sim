import type { CardScript } from '../../src/dsl.ts';

/** P-048 Arlong. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_048: CardScript = {
  cardId: 'P-048',
  textHash: '105f8a1d997a4c',
  verified: {
    source: 'cards/overrides/P-048.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] [When Attacking] If you have 4 or more Life cards, your opponent places 1 card from their hand at the bottom of their deck',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '>=', 4] },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'hand',
                    owner: 'opponent',
                    chooser: 'opponent',
                    pick: { exactly: 1 },
                  },
                  to: { zone: 'deck', position: 'bottom' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO P-048: the opponent, as owner of the hand, chooses which card goes to the bottom of their deck',
    'reading: "4 or more Life cards" is your own Life, read when the effect resolves; an opponent with an empty hand places nothing',
  ],
};
