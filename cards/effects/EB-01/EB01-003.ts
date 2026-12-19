import type { CardScript } from '../../src/dsl.ts';

/** EB01-003 Kid & Killer. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_003: CardScript = {
  cardId: 'EB01-003',
  textHash: '1eed4a8055c608',
  verified: {
    source: 'cards/overrides/EB01-003.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If your opponent has 2 or less Life, this Character gains +2000 power during this turn',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              2,
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  amount: 2000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-EB01 EB01-003: the +2000 stays when the Life count changes later'],
};
