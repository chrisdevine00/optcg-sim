import type { CardScript } from '../../src/dsl.ts';

/** OP04-112 Yamato. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_112: CardScript = {
  cardId: 'OP04-112',
  textHash: '13a6b080fee116',
  verified: {
    source: 'cards/overrides/OP04-112.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "K.O. up to 1 of your opponent's Characters with cost equal to or less than both players' Life; then if you have 1 or less Life, add up to 1 card from the top of your deck to the top of your Life",
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: {
                    life: 'both',
                  },
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              1,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'deckTop',
                    owner: 'you',
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'life',
                    position: 'top',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'The Life total is read when the effect resolves, both players; the second sentence is its own condition read after the K.O.',
  ],
};
