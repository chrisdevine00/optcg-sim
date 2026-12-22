import type { CardScript } from '../../src/dsl.ts';

/** OP01-002 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_002: CardScript = {
  cardId: 'OP01-002',
  textHash: '145799688133f1',
  verified: {
    source: 'cards/overrides/OP01-002.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '(2): if you have 5 Characters, return 1 to hand, then play a Character cost 5 or less of a different color',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 2 }],
      effect: [
        {
          if: { cmp: [{ count: { from: 'characters', owner: 'you' } }, '=', 5] },
          then: [
            {
              do: {
                move: {
                  what: { from: 'characters', owner: 'you', pick: { exactly: 1 }, bind: 'R' },
                  to: { zone: 'hand' },
                },
              },
              label: 'returned',
            },
            {
              ifDid: 'returned',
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
                            { cost: { lte: 5 } },
                            { not: { sameColorsAs: 'R' } },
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
    },
  ],
  rulings: [
    'reading (audit R1): exactly 5 Characters, read at resolution; the return is mandatory',
    'Owner (OP-01.3, 2026-12-21): "a different color" compares the color set as a whole; after a red/green Character, red/blue, mono-red and mono-green are legal, only red/green is not',
  ],
};
