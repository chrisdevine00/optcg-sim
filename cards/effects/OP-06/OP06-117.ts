import type { CardScript } from '../../src/dsl.ts';

/** OP06-117 The Ark Maxim. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_117: CardScript = {
  cardId: 'OP06-117',
  textHash: '11f412b7c6de0a',
  verified: {
    source: 'cards/overrides/OP06-117.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Rest this card and 1 of your [Enel] cards: K.O. all of your opponent's Characters with cost 2 or less",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          restSelf: true,
        },
        {
          rest: {
            from: ['leader', 'characters'],
            owner: 'you',
            filter: {
              name: 'Enel',
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
                },
              },
            },
          },
        },
      ],
    },
  ],
};
