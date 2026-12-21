import type { CardScript } from '../../src/dsl.ts';

/** P-081 Dracule Mihawk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_081: CardScript = {
  cardId: 'P-081',
  textHash: '1eb0b8a7324534',
  verified: { source: 'cards/overrides/P-081.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'activate',
      label:
        "You may return this Character to the owner's hand: if you have 3 or more blue {Cross Guild} Characters, play up to 1 {Cross Guild} Character with a cost of 5 from your hand",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ move: { from: 'self', owner: 'you', pick: { exactly: 1 } }, to: { zone: 'hand' } }],
      effect: [
        {
          if: {
            cmp: [
              {
                count: {
                  from: 'characters',
                  owner: 'you',
                  filter: { all: [{ color: 'Blue' }, { type: 'Cross Guild' }] },
                },
              },
              '>=',
              3,
            ],
          },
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
                        { type: 'Cross Guild' },
                        { cost: { eq: 5 } },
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
    'reading (audit R2): the cost is paid first (CR 8-3-1), so the count is read when the effect resolves and this Mihawk no longer counts',
  ],
};
