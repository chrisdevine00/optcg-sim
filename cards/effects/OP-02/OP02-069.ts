import type { CardScript } from '../../src/dsl.ts';

/** OP02-069 DEATH WINK. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_069: CardScript = {
  cardId: 'OP02-069',
  textHash: '03041c32842882',
  verified: {
    source:
      'cards/overrides/OP02-069.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +6000 power during this battle. Then, draw cards so that you have 2 cards in your hand',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 6000,
              duration: 'battle',
            },
          },
        },
        { do: { draw: { sum: [2, { mul: [{ hand: 'you' }, -1] }] } } },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Return up to 1 Character with a cost of 7 or less to the owner's hand",
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 7 } },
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
