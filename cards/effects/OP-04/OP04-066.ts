import type { CardScript } from '../../src/dsl.ts';

/** OP04-066 Miss.Valentine(Mikita). */
export const OP04_066: CardScript = {
  cardId: 'OP04-066',
  textHash: '1e99daa1c5c592',
  verified: {
    source: 'cards/overrides/OP04-066.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Look at 5; reveal up to 1 card with a type including "Baroque Works" to your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { typeIncludes: 'Baroque Works' },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'DON!! \u22121: play this card',
      kind: 'trigger',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    'QA-OP04 Q42: another [Miss.Valentine(Mikita)] may be taken',
    'QA-OP04 Q43: the [Trigger] play is not optional once the DON!! \u22121 is paid',
  ],
};
