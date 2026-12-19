import type { CardScript } from '../../src/dsl.ts';

/** OP06-033 Vander Decken IX. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_033: CardScript = {
  cardId: 'OP06-033',
  textHash: '153a2f4bbd5a76',
  verified: {
    source: 'cards/overrides/OP06-033.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may trash 1 {Fish-Man} card from your hand, or 1 [The Ark Noah] from your hand or field: K.O. up to 1 of your opponent's rested Characters",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          oneOf: [
            [
              {
                trash: {
                  from: 'hand',
                  owner: 'you',
                  filter: { any: [{ type: 'Fish-Man' }, { name: 'The Ark Noah' }] },
                  pick: { exactly: 1 },
                },
              },
            ],
            [
              {
                trash: {
                  from: 'stage',
                  owner: 'you',
                  filter: { name: 'The Ark Noah' },
                  pick: { exactly: 1 },
                },
              },
            ],
          ],
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { state: 'rested' },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading: the quoted "Fish-Man" is the exact type {Fish-Man} ([The Ark Noah] is {Fish-Man Island}, so it is matched by name); the cost is one trash from the hand or the Stage [The Ark Noah] on your field (`oneOf`); the K.O. is "up to 1" and may be declined',
  ],
};
