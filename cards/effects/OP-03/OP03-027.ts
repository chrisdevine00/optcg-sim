import type { CardScript } from '../../src/dsl.ts';

/** OP03-027 Sham. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_027: CardScript = {
  cardId: 'OP03-027',
  textHash: '04f119c6aaeb06',
  verified: {
    source: 'cards/overrides/OP03-027.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] If your Leader has the {East Blue} type, rest up to 1 of your opponent's Characters with a cost of 2 or less and, if you don't have [Buchi], play up to 1 [Buchi] from your hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { type: 'East Blue' } },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 2 } },
                  pick: { upTo: 1 },
                },
              },
            },
            {
              if: { none: { from: 'characters', owner: 'you', filter: { name: 'Buchi' } } },
              then: [
                {
                  do: {
                    play: {
                      what: {
                        from: 'hand',
                        owner: 'you',
                        filter: { name: 'Buchi' },
                        pick: { upTo: 1 },
                      },
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q11: with a Leader that does not have the {East Blue} type, no [Buchi] is played even with none on the field (both halves are inside the Leader condition)',
    'reading (R12): "if you don\'t have [Buchi]" is read after the rest: no Character named [Buchi] on your field; it does not depend on whether a Character was rested; the play is asked on the name only (an "up to 1" at max 0 with no [Buchi] in hand)',
  ],
};
