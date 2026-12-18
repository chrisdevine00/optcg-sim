import type { CardScript } from '../../src/dsl.ts';

/** OP08-068 Charlotte Perospero. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_068: CardScript = {
  cardId: 'OP08-068',
  textHash: '19641f8a38e586',
  verified: {
    source: 'cards/overrides/OP08-068.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-ko',
      label: 'Add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'rested',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'DON!! −1: play this card',
      kind: 'trigger',
      cost: [
        {
          donMinus: 1,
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
