import type { CardScript } from '../../src/dsl.ts';

/** OP07-032 Fisher Tiger. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_032: CardScript = {
  cardId: 'OP07-032',
  textHash: '13151b1b5b3efd',
  verified: {
    source: 'cards/overrides/OP07-032.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rush-character',
      label: 'This Character can attack Characters on the turn in which it is played',
      kind: 'permanent',
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Rush: Character',
          },
        },
      ],
    },
    {
      id: 'on-play',
      label:
        "If your Leader has the [Fish-Man] or [Merfolk] type, rest up to 1 of your opponent's Characters with a cost of 6 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              any: [
                {
                  type: 'Fish-Man',
                },
                {
                  type: 'Merfolk',
                },
              ],
            },
          },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 6,
                    },
                  },
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
