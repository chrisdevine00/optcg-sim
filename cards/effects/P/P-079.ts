import type { CardScript } from '../../src/dsl.ts';

/** P-079 Lim. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_079: CardScript = {
  cardId: 'P-079',
  textHash: '1c7bf33deaeae1',
  verified: { source: 'cards/overrides/P-079.json (card text in cards/data)', date: '2026-12-21' },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'end-turn',
      label:
        '[End of Your Turn] If you have 2 or more rested {ODYSSEY} Characters, set this Character as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          if: {
            cmp: [
              {
                count: {
                  from: 'characters',
                  owner: 'you',
                  filter: { all: [{ type: 'ODYSSEY' }, { state: 'rested' }] },
                },
              },
              '>=',
              2,
            ],
          },
          then: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
        },
      ],
    },
  ],
  rulings: [
    'reading: the colon-less "If" is an effect `if` (OP09-031 shape); a rested Lim counts herself',
  ],
};
