import type { CardScript } from '../../src/dsl.ts';

/** OP07-056 Slave Arrow. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_056: CardScript = {
  cardId: 'OP07-056',
  textHash: '0aff36afb34bec',
  verified: {
    source: 'cards/overrides/OP07-056.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "You may return 1 of your Characters with a cost of 2 or more to the owner's hand: up to 1 of your Leader or Character cards gains +4000 power during this battle",
      kind: 'activate',
      when: 'counter',
      costOptional: true,
      cost: [
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: { cost: { gte: 2 } },
            pick: { exactly: 1 },
          },
          to: { zone: 'hand' },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        'Draw 2 cards and place 2 cards from your hand at the bottom of your deck in any order',
      kind: 'trigger',
      effect: [
        { do: { draw: 2 } },
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', pick: { exactly: 2 } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "You may return" is the Counter cost (costOptional): the Event is played and its printed cost paid, then the return is asked and may be declined; declining gives no +4000',
  ],
};
