import type { CardScript } from '../../src/dsl.ts';

/** OP07-110 York. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_110: CardScript = {
  cardId: 'OP07-110',
  textHash: '1362a4d891be2a',
  verified: {
    source: 'cards/overrides/OP07-110.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
          },
        },
      ],
      label:
        "Add 1 card from the top or bottom of your Life to your hand: K.O. up to 1 of the opponent's Characters with cost 2 or less",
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
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'If your Leader is [Vegapunk], play this card',
      effect: [
        {
          if: {
            leader: {
              name: 'Vegapunk',
            },
          },
          then: [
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
    },
  ],
};
