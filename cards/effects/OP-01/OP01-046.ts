import type { CardScript } from '../../src/dsl.ts';

/** OP01-046 Denjiro. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_046: CardScript = {
  cardId: 'OP01-046',
  textHash: '0a9272ee52cf90',
  verified: {
    source: 'cards/overrides/OP01-046.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1][When Attacking] If your Leader is [Kouzuki Oden], set up to 2 of your DON!! cards as active',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          if: { leader: { name: 'Kouzuki Oden' } },
          then: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 2 } } } }],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q31: playable and attackable with another Leader; the [When Attacking] then does nothing',
    'reading: no colon, so the Leader check is an effect `if`; only DON!! in the cost area is set (as OP04-019)',
  ],
};
