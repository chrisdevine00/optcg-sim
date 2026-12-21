import type { CardScript } from '../../src/dsl.ts';

/** P-148 Mr.3(Galdino). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_148: CardScript = {
  cardId: 'P-148',
  textHash: '02ff2ad17207a6',
  keywords: ['Blocker'],
  verified: {
    source: 'cards/overrides/P-148.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'give-don',
      label:
        'Once Per Turn: if there is a Character with a cost of 0 or 8 or more, give up to 1 rested DON!! card to your Leader or 1 of your Characters',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          if: {
            any: [
              { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
              { exists: { from: 'characters', owner: 'any', filter: { cost: { gte: 8 } } } },
            ],
          },
          then: [
            {
              do: {
                giveDon: {
                  n: 1,
                  state: 'rested',
                  to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: no colon before the "If", so an effect `if` (DECISIONS 2026-11-24): the ability is always offered and spends its Once Per Turn when the check fails',
  ],
};
