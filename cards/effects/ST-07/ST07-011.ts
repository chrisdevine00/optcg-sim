import type { CardScript } from '../../src/dsl.ts';

/** ST07-011 Zeus. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST07_011: CardScript = {
  cardId: 'ST07-011',
  textHash: '0257641193664f',
  verified: {
    source:
      'cards/overrides/ST07-011.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character: up to 1 of your [Charlotte Linlin] cards gains [Banish] during this turn',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            grant: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { name: 'Charlotte Linlin' },
                pick: { upTo: 1 },
              },
              keyword: 'Banish',
              duration: 'thisTurn',
            },
          },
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
    'QA-ST07 Q7: "your [Charlotte Linlin] cards" are both your Leader and your Characters with that name',
  ],
};
