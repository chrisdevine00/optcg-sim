import type { CardScript } from '../../src/dsl.ts';

/** ST13-017 Flame Dragon King. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_017: CardScript = {
  cardId: 'ST13-017',
  textHash: '0a59a1e5ddafa2',
  verified: {
    source: 'cards/overrides/ST13-017.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +4000 power during this battle; then look at all your Life cards and place them back in any order',
      kind: 'activate',
      when: 'counter',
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
        { do: { lookAtLife: { owner: 'you', n: 'all', place: 'anyOrder' } } },
      ],
    },
    {
      id: 'trigger',
      label:
        'You may add 1 card from the top or bottom of your Life cards to your hand: add up to 1 card from your hand to the top of your Life cards',
      kind: 'trigger',
      cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', pick: { upTo: 1 } },
              to: { zone: 'life', position: 'top' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST13 Q13: the face-up Life cards go back face-up and the face-down ones face-down',
    'reading (R18): the [Trigger] cost reads the Life left after this card left it (it is a Life card taken by damage); with 0 Life it cannot be paid and nothing happens; the card added goes face-down on top of Life',
  ],
};
