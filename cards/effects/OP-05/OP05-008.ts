import type { CardScript } from '../../src/dsl.ts';

/** OP05-008 Chaka. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_008: CardScript = {
  cardId: 'OP05-008',
  textHash: '132243ba50e61a',
  verified: {
    source: 'cards/overrides/OP05-008.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Once per turn [DON!! x1]: give up to 2 rested DON!! to your Leader or 1 of your Characters',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            giveDon: {
              n: 2,
              state: 'rested',
              to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q10: the DON!! go to one card, not one each to the Leader and a Character; "up to 2" asks a count when 2 or more are rested (as OP07-015)',
  ],
};
