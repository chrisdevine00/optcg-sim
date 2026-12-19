import type { CardScript } from '../../src/dsl.ts';

/** OP04-104 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_104: CardScript = {
  cardId: 'OP04-104',
  textHash: '15b5beb1240698',
  verified: {
    source: 'cards/overrides/OP04-104.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Trash 1 card from your hand: play this card',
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
      ],
    },
  ],
};
