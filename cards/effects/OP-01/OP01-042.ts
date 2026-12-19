import type { CardScript } from '../../src/dsl.ts';

/** OP01-042 Komurasaki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_042: CardScript = {
  cardId: 'OP01-042',
  textHash: '02328e0c69fdb9',
  verified: {
    source: 'cards/overrides/OP01-042.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] (3): if your Leader is [Kouzuki Oden], set up to 1 of your {Land of Wano} Characters with a cost of 3 or less as active',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ restDon: 3 }],
      effect: [
        {
          if: { leader: { name: 'Kouzuki Oden' } },
          then: [
            {
              do: {
                setActive: {
                  from: 'characters',
                  owner: 'you',
                  filter: { all: [{ type: 'Land of Wano' }, { cost: { lte: 3 } }] },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q30: with another Leader the cost may still be paid, for nothing',
    'reading: the Leader is read after the cost is paid (as ST12-007)',
  ],
};
