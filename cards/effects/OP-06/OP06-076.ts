import type { CardScript } from '../../src/dsl.ts';

/** OP06-076 Hitokiri Kamazo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_076: CardScript = {
  cardId: 'OP06-076',
  textHash: '0e697b2a96104c',
  verified: {
    source:
      'cards/overrides/OP06-076.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'don-returned',
      label:
        "[Your Turn][Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'auto',
      when: [
        {
          event: 'donReturned',
          owner: 'you',
        },
      ],
      oncePerTurn: true,
      conditions: [
        {
          yourTurn: true,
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
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP17-062, EB02-035): any return of your DON!! counts, a DON!! −N cost included, once per turn; only on your turn',
  ],
};
