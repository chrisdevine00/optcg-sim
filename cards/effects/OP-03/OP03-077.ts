import type { CardScript } from '../../src/dsl.ts';

/** OP03-077 Charlotte Linlin. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_077: CardScript = {
  cardId: 'OP03-077',
  textHash: '1acf1f1e26f40f',
  verified: {
    source:
      'cards/overrides/OP03-077.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x2] Rest 2 DON!! and trash 1 card from your hand: if you have 1 or less Life, add up to 1 card from the top of your deck to the top of your Life',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      cost: [{ restDon: 2 }, { trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '<=', 1] },
          then: [
            {
              do: {
                move: {
                  what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
                  to: { zone: 'life', position: 'top' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP04-098, EB04-054): the "If" follows the colon, so it is an effect condition: the cost is paid even with 2 or more Life and nothing happens; the Life count is read after the cost; "up to 1" may be declined',
  ],
};
