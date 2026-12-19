import type { CardScript } from '../../src/dsl.ts';

/** OP04-095 Barrier!!. */
export const OP04_095: CardScript = {
  cardId: 'OP04-095',
  textHash: '0778b3930fc0df',
  verified: {
    source: 'cards/overrides/OP04-095.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +2000 power during this battle; then with 15 or more cards in your trash, that card gains an additional +2000',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: { upTo: 1 },
                bind: 'boosted',
              },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          if: { cmp: [{ trash: 'you' }, '>=', 15] },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    filter: { ref: 'boosted' },
                  },
                  amount: 2000,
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
      label: 'Draw 2 cards and trash 1 card from your hand',
      kind: 'trigger',
      effect: [
        { do: { draw: 2 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q55, Q56: the additional +2000 goes to the same card only; the Event itself counts toward the 15',
  ],
};
