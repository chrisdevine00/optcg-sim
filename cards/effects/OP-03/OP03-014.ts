import type { CardScript } from '../../src/dsl.ts';

/** OP03-014 Monkey.D.Garp. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_014: CardScript = {
  cardId: 'OP03-014',
  textHash: '078f54d514455b',
  verified: {
    source:
      'cards/overrides/OP03-014.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'Play up to 1 red Character card with a cost of 1 from your hand',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { color: 'Red' }, { cost: { eq: 1 } }],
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
    'reading: no prompt depends on the hand (the "up to 1" is asked at max 0); a cost of exactly 1',
  ],
};
