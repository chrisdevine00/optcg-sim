import type { CardScript } from '../../src/dsl.ts';

/** OP07-106 Fuza. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_106: CardScript = {
  cardId: 'OP07-106',
  textHash: '1b4f9206d56508',
  verified: {
    source: 'cards/overrides/OP07-106.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      label:
        "If you have 1 or less Life cards, K.O. up to 1 of the opponent's Characters with cost 3 or less",
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              1,
            ],
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 3,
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
