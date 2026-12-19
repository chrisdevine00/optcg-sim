import type { CardScript } from '../../src/dsl.ts';

/** OP03-117 Napoleon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_117: CardScript = {
  cardId: 'OP03-117',
  textHash: '0833302f6ba4b3',
  verified: {
    source:
      'cards/overrides/OP03-117.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character: up to 1 of your [Charlotte Linlin] cards gains +1000 power until the start of your next turn',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
                filter: {
                  name: 'Charlotte Linlin',
                },
              },
              amount: 1000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play this card',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q46: "your [Charlotte Linlin] cards" are both your Leader and your Characters with that name',
  ],
};
