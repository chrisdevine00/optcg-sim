import type { CardScript } from '../../src/dsl.ts';

/** ST13-018 Gum-Gum Jet Spear. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_018: CardScript = {
  cardId: 'ST13-018',
  textHash: '0bf83a10db83f2',
  verified: {
    source: 'cards/overrides/ST13-018.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +2000 power during this battle; then, if you have 0 Life cards, draw 1 card',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          if: { cmp: [{ life: 'you' }, '=', 0] },
          then: [{ do: { draw: 1 } }],
        },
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
    'reading (R18): the [Trigger] cost reads the Life left after this card left it; with 0 Life it cannot be paid and nothing happens; the card added goes face-down on top of Life',
  ],
};
