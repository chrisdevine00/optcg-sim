import type { CardScript } from '../../src/dsl.ts';

/** OP06-100 Inuarashi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_100: CardScript = {
  cardId: 'OP06-100',
  textHash: '14ec8c47f64378',
  verified: {
    source: 'cards/overrides/OP06-100.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x2] Trash 1 card from your hand: K.O. up to 1 opponent Character with cost equal to or less than their Life',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 2,
        },
      ],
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
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: {
                    life: 'opponent',
                  },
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
      label: 'If your opponent has 3 or less Life cards, play this card',
      kind: 'trigger',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              3,
            ],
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
