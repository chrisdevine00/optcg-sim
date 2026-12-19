import type { CardScript } from '../../src/dsl.ts';

/** OP02-111 Fullbody. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_111: CardScript = {
  cardId: 'OP02-111',
  textHash: '08190449a8340c',
  verified: {
    source:
      'cards/overrides/OP02-111.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'If you have [Jango], this card gains +3000 power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { exists: { from: 'characters', owner: 'you', filter: { name: 'Jango' } } },
          then: [
            {
              do: {
                power: { target: { from: 'self', owner: 'you' }, amount: 3000, duration: 'battle' },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['colon-less "If": an effect if on a [Jango] Character you control'],
};
