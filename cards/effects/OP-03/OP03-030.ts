import type { CardScript } from '../../src/dsl.ts';

/** OP03-030 Nami. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_030: CardScript = {
  cardId: 'OP03-030',
  textHash: '1685b4bcae5351',
  verified: {
    source: 'cards/overrides/OP03-030.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 green {East Blue} type card other than [Nami] and add it to your hand; the rest to the bottom in any order',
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
                  filter: {
                    all: [{ color: 'Green' }, { type: 'East Blue' }, { not: { name: 'Nami' } }],
                  },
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
      label: '[Trigger] Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    'reading: "green {East Blue} type card" is any category (Character, Event or Stage) that is green (a multicolor card with green counts) and has the exact type {East Blue}; the search may take nothing',
  ],
};
