import type { CardScript } from '../../src/dsl.ts';

/** OP01-060 Donquixote Doflamingo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_060: CardScript = {
  cardId: 'OP01-060',
  textHash: '0981d3e462f903',
  verified: {
    source: 'cards/overrides/OP01-060.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x2] (1): reveal the top card; if a {The Seven Warlords of the Sea} Character cost 4 or less, you may play it rested',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      cost: [{ restDon: 1 }],
      effect: [
        { do: { reveal: { from: 'deckTop', n: 1, bind: 'revealed' } } },
        {
          if: {
            ref: 'revealed',
            matches: {
              all: [
                { category: ['Character'] },
                { type: 'The Seven Warlords of the Sea' },
                { cost: { lte: 4 } },
              ],
            },
          },
          then: [
            {
              may: [
                {
                  do: {
                    play: {
                      what: {
                        from: 'deckTop',
                        owner: 'you',
                        filter: { ref: 'revealed' },
                        pick: { exactly: 1 },
                      },
                      rested: true,
                    },
                  },
                },
              ],
              label: 'play',
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q43: a card not played stays on top of the deck (the reveal leaves it there); the reveal is public, so the play prompt is no hidden gate',
  ],
};
