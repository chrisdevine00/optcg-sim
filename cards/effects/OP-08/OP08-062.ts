import type { CardScript } from '../../src/dsl.ts';

/** OP08-062 Charlotte Katakuri. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_062: CardScript = {
  cardId: 'OP08-062',
  textHash: '146b2e634a4b0c',
  verified: {
    source: 'cards/overrides/OP08-062.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Trash this Character: with a {Big Mom Pirates} Leader, play up to 1 [Charlotte Katakuri] from hand with cost 3 or more and at most the DON!! on your opponent's field",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trashSelf: true }],
      effect: [
        {
          if: { leader: { type: 'Big Mom Pirates' } },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: {
                      all: [
                        { category: ['Character'] },
                        { name: 'Charlotte Katakuri' },
                        { cost: { gte: 3 } },
                        { cost: { lte: { donOnField: 'opponent' } } },
                      ],
                    },
                    pick: { upTo: 1 },
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "reading R11: the opponent's DON!! count is every DON!! on their field (cost area and given); the If is after the colon, so the cost is paid even with another Leader",
  ],
};
