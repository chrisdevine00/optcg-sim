import type { CardScript } from '../../src/dsl.ts';

/** OP02-113 Helmeppo. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_113: CardScript = {
  cardId: 'OP02-113',
  textHash: '0a7b91a2e6df45',
  verified: {
    source:
      'cards/overrides/OP02-113.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "Give up to 1 of your opponent's Characters -2 cost during this turn, then if there is a Character with a cost of 0, this Character gains +2000 power during this battle",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
        {
          if: { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
          then: [
            {
              do: {
                power: { target: { from: 'self', owner: 'you' }, amount: 2000, duration: 'battle' },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    'QA-OP02 Q78: any Character with a cost of 0 counts, not only the one just reduced',
    'Q79: the +2000 is once, however many have a cost of 0',
  ],
};
