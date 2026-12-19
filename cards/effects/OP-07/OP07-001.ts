import type { CardScript } from '../../src/dsl.ts';

/** OP07-001 Monkey.D.Dragon (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_001: CardScript = {
  cardId: 'OP07-001',
  textHash: '1595d51925d219',
  verified: {
    source: 'cards/overrides/OP07-001.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'give-don',
      label:
        'Once per turn: give up to 2 total of your currently given DON!! cards to 1 of your Characters',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            select: { from: 'characters', owner: 'you', pick: { exactly: 1 }, bind: 'receiver' },
          },
        },
        ...[1, 2].map(() => ({
          do: {
            moveDon: {
              n: 1,
              from: {
                from: ['leader', 'characters'] as ('leader' | 'characters')[],
                owner: 'you' as const,
                filter: { not: { ref: 'receiver' } },
                pick: { upTo: 1 },
              },
              to: {
                from: 'characters' as const,
                owner: 'you' as const,
                filter: { ref: 'receiver' },
                pick: { exactly: 1 },
              },
            },
          },
        })),
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q1: all the DON!! go to the one Character; Q2: not from the Character that receives them; Q3: the 2 may come from two different cards',
    'Reading R1: a source may be your Leader as well as a Character; the receiver is always a Character, never the Leader',
  ],
};
