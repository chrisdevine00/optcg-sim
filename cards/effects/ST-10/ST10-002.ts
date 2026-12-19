import type { CardScript } from '../../src/dsl.ts';

/** ST10-002 Monkey.D.Luffy. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_002: CardScript = {
  cardId: 'ST10-002',
  textHash: '095b53493b9d37',
  verified: {
    source: 'cards/overrides/ST10-002.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'If you have 0 or 8 or more DON!! on your field, add up to 1 DON!! and set it as active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [
        {
          any: [
            {
              cmp: [
                {
                  donOnField: 'you',
                },
                '=',
                0,
              ],
            },
            {
              cmp: [
                {
                  donOnField: 'you',
                },
                '>=',
                8,
              ],
            },
          ],
        },
      ],
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'active',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST10 Q4: "0 DON!! cards on your field" counts the cost area and given DON!! (donOnField); Q3: not usable before the Main Phase',
  ],
};
