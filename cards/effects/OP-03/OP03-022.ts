import type { CardScript } from '../../src/dsl.ts';

/** OP03-022 Arlong. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_022: CardScript = {
  cardId: 'OP03-022',
  textHash: '1a2cba4c8733c8',
  verified: {
    source:
      'cards/overrides/OP03-022.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x2] Rest 1 DON!!: play up to 1 Character with a cost of 4 or less and a [Trigger] from your hand',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      cost: [{ restDon: 1 }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { cost: { lte: 4 } }, { hasTrigger: true }],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "a [Trigger]" is a card whose printed text has a [Trigger] (`hasTrigger`); no prompt depends on the hand (the "up to 1" is asked at max 0)',
  ],
};
