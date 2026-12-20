import type { CardScript } from '../../src/dsl.ts';

/** ST07-009 Charlotte Mont-d'or. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST07_009: CardScript = {
  cardId: 'ST07-009',
  textHash: '0dd23a1cacd72e',
  verified: {
    source:
      'cards/overrides/ST07-009.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may rest this Character and add 1 card from the top or bottom of your Life cards to your hand: K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }, { lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'You may trash 1 card from your hand: play this card',
      kind: 'trigger',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    'reading: adding a Life card to the hand is not damage (no [Trigger]); the cost is one list paid in full (an active Character and a Life card)',
  ],
};
