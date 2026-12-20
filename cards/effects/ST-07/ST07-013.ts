import type { CardScript } from '../../src/dsl.ts';

/** ST07-013 Prometheus. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST07_013: CardScript = {
  cardId: 'ST07-013',
  textHash: '02b79500a8c1eb',
  verified: {
    source:
      'cards/overrides/ST07-013.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character: up to 1 of your [Charlotte Linlin] cards gains [Double Attack] during this turn',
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
              keyword: 'Double Attack',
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
    'QA-ST07 Q8: "your [Charlotte Linlin] cards" are both your Leader and your Characters with that name',
  ],
};
