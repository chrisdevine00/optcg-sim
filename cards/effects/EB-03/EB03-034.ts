import type { CardScript } from '../../src/dsl.ts';

/** EB03-034 Charlotte Linlin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB03_034: CardScript = {
  cardId: 'EB03-034',
  textHash: '13879ca6b6925b',
  verified: {
    source:
      'cards/overrides/EB03-034.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Draw 1 card and place 1 card from your hand at the top of your deck. Then, add up to 1 DON!! card from your DON!! deck and set it as active',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        { do: { draw: 1 } },
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', pick: { exactly: 1 } },
              to: { zone: 'deck', position: 'top' },
            },
          },
        },
        { do: { addDon: [{ n: 1, state: 'active', upTo: true }] } },
      ],
    },
    {
      id: 'on-ko',
      label: 'DON!! -1: add up to 1 card from the top of your deck to the top of your Life cards',
      kind: 'auto',
      when: ['onKO'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            move: {
              what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
              to: { zone: 'life', position: 'top' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading R2 (as ST17-001): the placement is mandatory, exactly 1, the card just drawn allowed; with an empty hand nothing is placed',
  ],
};
