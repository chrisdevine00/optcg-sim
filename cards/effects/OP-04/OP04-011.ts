import type { CardScript } from '../../src/dsl.ts';

/** OP04-011. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_011: CardScript = {
  cardId: 'OP04-011',
  textHash: '0763eede02c68d',
  verified: {
    source: 'cards/overrides/OP04-011.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'Reveal the top card; if it is a Character with 6000 power or more, +3000 power this turn; then place it at the bottom of your deck',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        { do: { reveal: { from: 'deckTop', n: 1, bind: 'revealed' } } },
        {
          if: {
            ref: 'revealed',
            matches: { all: [{ category: ['Character'] }, { power: { gte: 6000 } }] },
          },
          then: [
            {
              do: {
                power: {
                  target: { from: 'self', owner: 'you' },
                  amount: 3000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
        { do: { lookAtTop: { n: 1, take: [], rest: 'bottomAnyOrder' } } },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q8: the reveal is mandatory',
    'R8: printed power of the revealed card; it goes to the bottom whatever it is (as EB01-029)',
  ],
};
