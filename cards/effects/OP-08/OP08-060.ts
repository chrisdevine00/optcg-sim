import type { CardScript } from '../../src/dsl.ts';

/** OP08-060 King. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_060: CardScript = {
  cardId: 'OP08-060',
  textHash: '1418e869a91405',
  verified: {
    source: 'cards/overrides/OP08-060.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! −1: if your opponent has 5 or more DON!!, this Character gains [Rush] this turn',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'opponent',
              },
              '>=',
              5,
            ],
          },
          then: [
            {
              do: {
                grant: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP08 Q16: the count is read when the effect resolves; Rush stays when the count drops later; DON!! −1 is optional and without it nothing happens',
  ],
};
