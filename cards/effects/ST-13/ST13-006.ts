import type { CardScript } from '../../src/dsl.ts';

/** ST13-006 Curly.Dadan. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_006: CardScript = {
  cardId: 'ST13-006',
  textHash: '119e0329e15ab4',
  verified: {
    source: 'cards/overrides/ST13-006.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        'Play up to 1 each of [Sabo], [Portgas.D.Ace], and [Monkey.D.Luffy] with a cost of 2 from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ name: 'Sabo' }, { cost: { eq: 2 } }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ name: 'Portgas.D.Ace' }, { cost: { eq: 2 } }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ name: 'Monkey.D.Luffy' }, { cost: { eq: 2 } }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (R13): "up to 1 each" is three plays in the order written (Sabo, Portgas.D.Ace, Monkey.D.Luffy), their [On Play]s resolving after the third; "a cost of 2" is the printed cost in hand; each play is up to 1 and may be skipped',
  ],
};
