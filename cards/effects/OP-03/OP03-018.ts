import type { CardScript } from '../../src/dsl.ts';

/** OP03-018 Fire Fist. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_018: CardScript = {
  cardId: 'OP03-018',
  textHash: '09cc40c13e71ca',
  verified: {
    source: 'cards/overrides/OP03-018.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] You may trash 1 Event from your hand: K.O. up to 1 of your opponent's Characters with 5000 power or less and up to 1 with 4000 power or less",
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { category: ['Event'] },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 5000 } },
              pick: { upTo: 1 },
              bind: 'first',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ power: { lte: 4000 } }, { not: { ref: 'first' } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] K.O. up to 1 of your opponent's Characters with 5000 power or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 5000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading (R11): two different Characters, chosen one after the other, the 5000-power one first; the second pick excludes the first (a K.O.'d one has left, a protected one stays excluded)",
    'reading: the cost trashes exactly 1 Event from the hand (the played Fire Fist is not in the hand); the cost is optional, declining it does nothing',
  ],
};
