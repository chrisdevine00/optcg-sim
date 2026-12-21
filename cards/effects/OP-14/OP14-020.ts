import type { CardScript } from '../../src/dsl.ts';

/** OP14-020 Dracule Mihawk (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP14_020: CardScript = {
  cardId: 'OP14-020',
  textHash: '06368189d10df3',
  verified: {
    source: 'cards/overrides/OP14-020.json (card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'boost',
      label: "If your opponent's Leader has the <Slash> attribute, this Leader gains +1000 power",
      kind: 'permanent',
      conditions: [
        { exists: { from: 'leader', owner: 'opponent', filter: { attribute: 'Slash' } } },
      ],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 1000 } }],
    },
    {
      id: 'activate',
      label:
        'You may rest 1 of your cards: if there is a Character with a cost of 5 or more, set up to 3 of your DON!! as active; then you cannot play Character cards during this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          rest: {
            from: ['leader', 'characters', 'stage', 'donCostArea'],
            owner: 'you',
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          if: { exists: { from: 'characters', owner: 'any', filter: { cost: { gte: 5 } } } },
          then: [
            { do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 3 } } } },
            {
              do: {
                restrict: {
                  target: 'you',
                  what: { cannotPlay: { category: ['Character'] } },
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP14 Q8: you cannot play Character cards by any means this turn once the effect has set DON!! active',
    'QA-OP14 Q9: the cost rests 1 of your active Leader, Character, Stage or DON!! cards (OP14-029 shape)',
    'QA-OP14 Q60: with no Character of cost 5 or more on either field the ability can still be activated; no DON!! is set and no restriction applies',
    'reading (audit R11): "has the <Slash> attribute" reads current attributes (a granted one counts), continuously, on both turns',
  ],
};
