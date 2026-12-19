import type { CardScript } from '../../src/dsl.ts';

/** OP03-115 Streusen. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_115: CardScript = {
  cardId: 'OP03-115',
  textHash: '1ea6e3baf838ae',
  verified: {
    source:
      'cards/overrides/OP03-115.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may trash 1 card with a [Trigger] from your hand: K.O. up to 1 of your opponent's Characters with a cost of 1 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
            filter: {
              hasTrigger: true,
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
                  lte: 1,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
