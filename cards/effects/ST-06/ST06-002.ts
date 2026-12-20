import type { CardScript } from '../../src/dsl.ts';

/** ST06-002 Koby. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_002: CardScript = {
  cardId: 'ST06-002',
  textHash: '0af11af298f2d1',
  verified: {
    source:
      'cards/overrides/ST06-002.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 0",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { eq: 0 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST06 Q1: playable with an empty hand, but the [On Play] cannot be activated (the cost needs a card)',
  ],
};
