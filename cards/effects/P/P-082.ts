import type { CardScript } from '../../src/dsl.ts';

/** P-082 Crocodile. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_082: CardScript = {
  cardId: 'P-082',
  textHash: '15b78859bcf6eb',
  verified: { source: 'cards/overrides/P-082.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'on-play',
      label:
        '[Your Turn] [On Play] If your Leader has the {Cross Guild} type or a type including "Baroque Works", place up to 1 of your opponent\'s Characters with 2000 power or less at the bottom of the owner\'s deck',
      kind: 'auto',
      when: ['onPlay'],
      conditions: [{ yourTurn: true }],
      effect: [
        {
          if: { leader: { any: [{ type: 'Cross Guild' }, { typeIncludes: 'Baroque Works' }] } },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { power: { lte: 2000 } },
                    pick: { upTo: 1 },
                  },
                  to: { zone: 'deck', position: 'bottom' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: "[Your Turn] [On Play]" is an ability condition (OP18-083); the Leader check is colon-less, so an effect `if`; "a type including" is `typeIncludes` (Former Baroque Works counts); current power',
  ],
};
