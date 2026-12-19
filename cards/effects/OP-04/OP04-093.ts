import type { CardScript } from '../../src/dsl.ts';

/** OP04-093 Gum-Gum King Kong Gun. */
export const OP04_093: CardScript = {
  cardId: 'OP04-093',
  textHash: '0a0ad4414d478b',
  verified: {
    source: 'cards/overrides/OP04-093.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Up to 1 of your {Dressrosa} Characters gains +6000 power during this turn; then with 15 or more cards in your trash, that card gains [Double Attack] during this turn',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: { type: 'Dressrosa' },
                pick: { upTo: 1 },
                bind: 'boosted',
              },
              amount: 6000,
              duration: 'thisTurn',
            },
          },
        },
        {
          if: { cmp: [{ trash: 'you' }, '>=', 15] },
          then: [
            {
              do: {
                grant: {
                  target: { from: 'characters', owner: 'you', filter: { ref: 'boosted' } },
                  keyword: 'Double Attack',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 3 cards and trash 2 cards from your hand',
      kind: 'trigger',
      effect: [
        { do: { draw: 3 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 2 } } } },
      ],
    },
  ],
  rulings: [
    'Reading R23: only the Character chosen for the +6000 gains [Double Attack]; none chosen, none gained',
    'QA-OP04 Q53: the Event itself is in the trash while it resolves and counts toward the 15',
  ],
};
