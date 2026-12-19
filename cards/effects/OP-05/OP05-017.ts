import type { CardScript } from '../../src/dsl.ts';

/** OP05-017 Lindbergh. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_017: CardScript = {
  cardId: 'OP05-017',
  textHash: '11fea2ab58254d',
  verified: {
    source: 'cards/overrides/OP05-017.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "If this Character has 7000 power or more, K.O. up to 1 of your opponent's Characters with 3000 power or less",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { self: { power: { gte: 7000 } } },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { power: { lte: 3000 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'You may trash 1 card from your hand: if your Leader is multicolored, play this card',
      kind: 'trigger',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          if: { leader: { multicolor: true } },
          then: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
        },
      ],
    },
  ],
};
