import type { CardScript } from '../../src/dsl.ts';

/** OP05-022 Donquixote Rosinante. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_022: CardScript = {
  cardId: 'OP05-022',
  textHash: '0c9f34ca68b424',
  verified: {
    source: 'cards/overrides/OP05-022.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'end',
      label: 'If you have 6 or less cards in your hand, set this Leader as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          if: { cmp: [{ hand: 'you' }, '<=', 6] },
          then: [{ do: { setActive: { from: 'leader', owner: 'you' } } }],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q12: a Leader that blocks and loses the battle deals damage to its controller as usual (engine rule, `runBattle`)',
    'Reading (audit R4): the hand is counted when the [End of Your Turn] resolves, after any other End-of-turn effect ordered before it',
  ],
};
