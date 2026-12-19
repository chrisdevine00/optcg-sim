import type { CardScript } from '../../src/dsl.ts';

/** OP08-104 Charlotte Poire. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_104: CardScript = {
  cardId: 'OP08-104',
  textHash: '12af2ef32743cd',
  verified: {
    source: 'cards/overrides/OP08-104.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label: 'You may trash 1 card from your hand: play this card. Then, draw 1 card',
      kind: 'trigger',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
};
