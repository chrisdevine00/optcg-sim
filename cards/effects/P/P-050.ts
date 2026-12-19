import type { CardScript } from '../../src/dsl.ts';

/** P-050 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_050: CardScript = {
  cardId: 'P-050',
  textHash: '0372548970b40e',
  verified: {
    source: 'cards/overrides/P-050.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'power',
      label:
        '[DON!! x1] [Your Turn] If you have 3 or less cards in your hand, this Character gains +4000 power',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { yourTurn: true }, { cmp: [{ hand: 'you' }, '<=', 3] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 4000 } }],
    },
  ],
  rulings: [
    'reading: continuous: +4000 only on your turn, with 1 or more DON!! given and 3 or less cards in hand; it ends as soon as any of those stops holding',
  ],
};
