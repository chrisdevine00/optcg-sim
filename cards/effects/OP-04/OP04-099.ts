import type { CardScript } from '../../src/dsl.ts';

/** OP04-099 Olin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_099: CardScript = {
  cardId: 'OP04-099',
  textHash: '08957688432914',
  verified: {
    source: 'cards/overrides/OP04-099.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  rules: [
    {
      alsoNamed: ['Charlotte Linlin'],
    },
  ],
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'If you have 1 or less Life, play this card',
      effect: [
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
  rulings: [
    'QA-OP04 Q57: with 2 Life before the damage the Life card is already taken, so the Trigger condition reads 1 and the card is played',
  ],
};
