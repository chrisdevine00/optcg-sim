import type { CardScript } from '../../src/dsl.ts';

/** OP02-063 Mr.1(Daz.Bonez). Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_063: CardScript = {
  cardId: 'OP02-063',
  textHash: '0a382d81a31a6b',
  verified: {
    source:
      'cards/overrides/OP02-063.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Add up to 1 blue Event with a cost of 1 from your trash to your hand',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: { all: [{ category: ['Event'] }, { color: 'Blue' }, { cost: { eq: 1 } }] },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
};
