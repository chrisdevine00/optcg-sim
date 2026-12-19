import type { CardScript } from '../../src/dsl.ts';

/** OP07-035 Karmic Punishment. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_035: CardScript = {
  cardId: 'OP07-035',
  textHash: '0e618d5ee86869',
  verified: {
    source: 'cards/overrides/OP07-035.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +2000 power during this battle; then, with 3 or more Characters, that card gains an additional +1000',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            select: {
              from: ['leader', 'characters'],
              owner: 'you',
              pick: { upTo: 1 },
              bind: 'chosen',
            },
          },
        },
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { ref: 'chosen' },
              },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          if: { cmp: [{ count: { from: 'characters', owner: 'you' } }, '>=', 3] },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    filter: { ref: 'chosen' },
                  },
                  amount: 1000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 4 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "that card" is the card chosen for the +2000; with no card chosen the extra +1000 has no target; the Character count is taken when the effect resolves (Characters only, the Leader does not count)',
  ],
};
